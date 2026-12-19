import { Injectable } from '@nestjs/common';
import { and, asc, count, desc, eq, ilike, inArray, type SQL } from 'drizzle-orm';
import { DrizzleService } from '../../database/drizzle.service.js';
import {
  certifications,
  genres,
  languages,
  movieGenres,
  movieLanguages,
  movieStatuses,
  movies,
} from '../../database/schema/index.js';
import type {
  Certification,
  Genre,
  Language,
  Movie,
  MovieStatus,
} from '../../database/schema/index.js';
import type { DbClient } from '../../database/types.js';

export type NewMovie = typeof movies.$inferInsert;

export interface MovieDetailRecord {
  movie: Movie;
  certification: Certification | null;
  originalLanguage: Language | null;
  status: MovieStatus | null;
  genres: Genre[];
  languages: Language[];
}

export interface MovieListFilters {
  page: number;
  limit: number;
  search?: string;
  genreId?: number;
  languageCode?: string;
  statusId?: number;
}

@Injectable()
export class MoviesRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async createMovie(input: NewMovie, db: DbClient = this.drizzle.db): Promise<Movie> {
    const [row] = await db.insert(movies).values(input).returning();
    return row;
  }

  async findById(id: number, db: DbClient = this.drizzle.db): Promise<Movie | null> {
    const [row] = await db.select().from(movies).where(eq(movies.movieId, id)).limit(1);
    return row ?? null;
  }

  async updateMovie(
    id: number,
    values: Partial<NewMovie>,
    db: DbClient = this.drizzle.db,
  ): Promise<Movie | null> {
    const [row] = await db
      .update(movies)
      .set(values)
      .where(eq(movies.movieId, id))
      .returning();
    return row ?? null;
  }

  async updateStatus(
    id: number,
    statusId: number,
    db: DbClient = this.drizzle.db,
  ): Promise<Movie | null> {
    const [row] = await db
      .update(movies)
      .set({ statusId })
      .where(eq(movies.movieId, id))
      .returning();
    return row ?? null;
  }

  async replaceGenres(
    movieId: number,
    genreIds: number[],
    db: DbClient = this.drizzle.db,
  ): Promise<void> {
    await db.delete(movieGenres).where(eq(movieGenres.movieId, movieId));

    if (genreIds.length > 0) {
      await db.insert(movieGenres).values(genreIds.map((genreId) => ({ movieId, genreId })));
    }
  }

  async replaceLanguages(
    movieId: number,
    languageCodes: string[],
    db: DbClient = this.drizzle.db,
  ): Promise<void> {
    await db.delete(movieLanguages).where(eq(movieLanguages.movieId, movieId));

    if (languageCodes.length > 0) {
      await db
        .insert(movieLanguages)
        .values(languageCodes.map((languageCode) => ({ movieId, languageCode })));
    }
  }

  async findDetailById(
    id: number,
    db: DbClient = this.drizzle.db,
  ): Promise<MovieDetailRecord | null> {
    const [row] = await db
      .select({
        movie: movies,
        certification: certifications,
        originalLanguage: languages,
        status: movieStatuses,
      })
      .from(movies)
      .leftJoin(certifications, eq(movies.certificationId, certifications.certificationId))
      .leftJoin(languages, eq(movies.originalLanguageCode, languages.code))
      .leftJoin(movieStatuses, eq(movies.statusId, movieStatuses.statusId))
      .where(eq(movies.movieId, id))
      .limit(1);

    if (!row) {
      return null;
    }

    const [genresByMovie, languagesByMovie] = await Promise.all([
      this.genresForMovieIds([id], db),
      this.languagesForMovieIds([id], db),
    ]);

    return {
      movie: row.movie,
      certification: row.certification ?? null,
      originalLanguage: row.originalLanguage ?? null,
      status: row.status ?? null,
      genres: genresByMovie.get(id) ?? [],
      languages: languagesByMovie.get(id) ?? [],
    };
  }

  async list(
    filters: MovieListFilters,
    db: DbClient = this.drizzle.db,
  ): Promise<{ items: MovieDetailRecord[]; total: number }> {
    const conditions: SQL[] = [];

    if (filters.search) {
      conditions.push(ilike(movies.title, `%${filters.search}%`));
    }

    if (filters.statusId !== undefined) {
      conditions.push(eq(movies.statusId, filters.statusId));
    }

    if (filters.genreId !== undefined) {
      const genreMovieIds = db
        .select({ movieId: movieGenres.movieId })
        .from(movieGenres)
        .where(eq(movieGenres.genreId, filters.genreId));
      conditions.push(inArray(movies.movieId, genreMovieIds));
    }

    if (filters.languageCode) {
      const languageMovieIds = db
        .select({ movieId: movieLanguages.movieId })
        .from(movieLanguages)
        .where(eq(movieLanguages.languageCode, filters.languageCode));
      conditions.push(inArray(movies.movieId, languageMovieIds));
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const page = Math.max(1, filters.page);
    const limit = Math.max(1, filters.limit);
    const offset = (page - 1) * limit;

    const [rows, totalRows] = await Promise.all([
      db
        .select({
          movie: movies,
          certification: certifications,
          originalLanguage: languages,
          status: movieStatuses,
        })
        .from(movies)
        .leftJoin(certifications, eq(movies.certificationId, certifications.certificationId))
        .leftJoin(languages, eq(movies.originalLanguageCode, languages.code))
        .leftJoin(movieStatuses, eq(movies.statusId, movieStatuses.statusId))
        .where(where)
        .orderBy(desc(movies.createdAt), desc(movies.movieId))
        .limit(limit)
        .offset(offset),
      db.select({ count: count() }).from(movies).where(where),
    ]);

    const ids = rows.map((row) => row.movie.movieId);
    const [genresByMovie, languagesByMovie] = await Promise.all([
      this.genresForMovieIds(ids, db),
      this.languagesForMovieIds(ids, db),
    ]);

    const items = rows.map<MovieDetailRecord>((row) => ({
      movie: row.movie,
      certification: row.certification ?? null,
      originalLanguage: row.originalLanguage ?? null,
      status: row.status ?? null,
      genres: genresByMovie.get(row.movie.movieId) ?? [],
      languages: languagesByMovie.get(row.movie.movieId) ?? [],
    }));

    return { items, total: Number(totalRows[0]?.count ?? 0) };
  }

  private async genresForMovieIds(ids: number[], db: DbClient): Promise<Map<number, Genre[]>> {
    const map = new Map<number, Genre[]>();

    if (ids.length === 0) {
      return map;
    }

    const rows = await db
      .select({ movieId: movieGenres.movieId, genre: genres })
      .from(movieGenres)
      .innerJoin(genres, eq(movieGenres.genreId, genres.genreId))
      .where(inArray(movieGenres.movieId, ids))
      .orderBy(asc(genres.name));

    for (const row of rows) {
      const list = map.get(row.movieId) ?? [];
      list.push(row.genre);
      map.set(row.movieId, list);
    }

    return map;
  }

  private async languagesForMovieIds(
    ids: number[],
    db: DbClient,
  ): Promise<Map<number, Language[]>> {
    const map = new Map<number, Language[]>();

    if (ids.length === 0) {
      return map;
    }

    const rows = await db
      .select({ movieId: movieLanguages.movieId, language: languages })
      .from(movieLanguages)
      .innerJoin(languages, eq(movieLanguages.languageCode, languages.code))
      .where(inArray(movieLanguages.movieId, ids))
      .orderBy(asc(languages.name));

    for (const row of rows) {
      const list = map.get(row.movieId) ?? [];
      list.push(row.language);
      map.set(row.movieId, list);
    }

    return map;
  }
}
