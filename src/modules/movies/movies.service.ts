import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { TransactionManager } from '../../database/transaction-manager.service.js';
import type { DbClient } from '../../database/types.js';
import type { CreateMovieDto } from './dto/create-movie.dto.js';
import type { ListMoviesQueryDto } from './dto/list-movies-query.dto.js';
import type { UpdateMovieDto } from './dto/update-movie.dto.js';
import type { UpdateMovieStatusDto } from './dto/update-movie-status.dto.js';
import { MovieReferenceRepository } from './movie-reference.repository.js';
import { MoviesRepository, type MovieDetailRecord, type NewMovie } from './movies.repository.js';
import type { MovieListResponse, MovieResponse } from './types/movie-response.js';

interface ReferenceRequirements {
  certificationId?: number;
  originalLanguageCode?: string;
  statusId?: number;
  genreIds?: number[];
  languageCodes?: string[];
}

@Injectable()
export class MoviesService {
  constructor(
    private readonly movies: MoviesRepository,
    private readonly reference: MovieReferenceRepository,
    private readonly transactions: TransactionManager,
  ) {}

  async list(query: ListMoviesQueryDto): Promise<MovieListResponse> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { items, total } = await this.movies.list({
      page,
      limit,
      search: query.search?.trim() || undefined,
      genreId: query.genreId,
      languageCode: query.languageCode?.trim().toLowerCase() || undefined,
      statusId: query.statusId,
    });

    return {
      items: items.map((item) => this.toResponse(item)),
      total,
      page,
      limit,
    };
  }

  async getById(id: number): Promise<MovieResponse> {
    const record = await this.movies.findDetailById(id);

    if (!record) {
      throw new NotFoundException('Movie not found');
    }

    return this.toResponse(record);
  }

  async create(dto: CreateMovieDto): Promise<MovieResponse> {
    const originalLanguageCode = dto.originalLanguageCode.trim().toLowerCase();
    const languageCodes = (dto.languageCodes ?? []).map((code) => code.trim().toLowerCase());
    const genreIds = dto.genreIds ?? [];
    const statusId = dto.statusId ?? 1;

    const createdId = await this.transactions.run(async (tx) => {
      await this.validateReferences(tx, {
        certificationId: dto.certificationId,
        originalLanguageCode,
        statusId,
        genreIds,
        languageCodes,
      });

      const movie = await this.movies.createMovie(
        {
          title: dto.title.trim(),
          description: dto.description ?? null,
          durationMinutes: dto.durationMinutes,
          releaseDate: dto.releaseDate ?? null,
          certificationId: dto.certificationId ?? null,
          originalLanguageCode,
          posterUrl: dto.posterUrl,
          backdropUrl: dto.backdropUrl ?? null,
          trailerUrl: dto.trailerUrl ?? null,
          statusId,
        },
        tx,
      );

      if (genreIds.length > 0) {
        await this.movies.replaceGenres(movie.movieId, genreIds, tx);
      }

      if (languageCodes.length > 0) {
        await this.movies.replaceLanguages(movie.movieId, languageCodes, tx);
      }

      return movie.movieId;
    });

    return this.getById(createdId);
  }

  async update(id: number, dto: UpdateMovieDto): Promise<MovieResponse> {
    const values: Partial<NewMovie> = {};

    const title = this.optionalString(dto.title as string | null | undefined, 'title');
    if (title !== undefined) {
      values.title = title;
    }

    const description = dto.description as string | null | undefined;
    if (description !== undefined) {
      values.description = description;
    }

    const durationMinutes = dto.durationMinutes as number | null | undefined;
    if (durationMinutes !== undefined) {
      if (durationMinutes === null) {
        throw new BadRequestException('durationMinutes cannot be null');
      }
      values.durationMinutes = durationMinutes;
    }

    const releaseDate = dto.releaseDate as string | null | undefined;
    if (releaseDate !== undefined) {
      values.releaseDate = releaseDate;
    }

    const certificationId = dto.certificationId as number | null | undefined;
    if (certificationId !== undefined) {
      values.certificationId = certificationId;
    }

    const originalLanguageCode = this.optionalString(
      dto.originalLanguageCode as string | null | undefined,
      'originalLanguageCode',
    )?.toLowerCase();
    if (originalLanguageCode !== undefined) {
      values.originalLanguageCode = originalLanguageCode;
    }

    const posterUrl = this.optionalString(dto.posterUrl as string | null | undefined, 'posterUrl');
    if (posterUrl !== undefined) {
      values.posterUrl = posterUrl;
    }

    const backdropUrl = dto.backdropUrl as string | null | undefined;
    if (backdropUrl !== undefined) {
      values.backdropUrl = backdropUrl;
    }

    const trailerUrl = dto.trailerUrl as string | null | undefined;
    if (trailerUrl !== undefined) {
      values.trailerUrl = trailerUrl;
    }

    const genreIdsInput = dto.genreIds as number[] | null | undefined;
    let genreIds: number[] | undefined;

    if (genreIdsInput !== undefined) {
      if (genreIdsInput === null) {
        throw new BadRequestException('genreIds cannot be null');
      }
      genreIds = genreIdsInput;
    }

    const languageCodesInput = dto.languageCodes as string[] | null | undefined;
    let languageCodes: string[] | undefined;

    if (languageCodesInput !== undefined) {
      if (languageCodesInput === null) {
        throw new BadRequestException('languageCodes cannot be null');
      }
      languageCodes = languageCodesInput.map((code) => code.trim().toLowerCase());
    }

    await this.transactions.run(async (tx) => {
      const existing = await this.movies.findById(id, tx);

      if (!existing) {
        throw new NotFoundException('Movie not found');
      }

      await this.validateReferences(tx, {
        certificationId: certificationId === null ? undefined : certificationId,
        originalLanguageCode,
        genreIds,
        languageCodes,
      });

      if (Object.keys(values).length > 0) {
        await this.movies.updateMovie(id, values, tx);
      }

      if (genreIds !== undefined) {
        await this.movies.replaceGenres(id, genreIds, tx);
      }

      if (languageCodes !== undefined) {
        await this.movies.replaceLanguages(id, languageCodes, tx);
      }
    });

    return this.getById(id);
  }

  async updateStatus(id: number, dto: UpdateMovieStatusDto): Promise<MovieResponse> {
    await this.transactions.run(async (tx) => {
      const movie = await this.movies.findById(id, tx);

      if (!movie) {
        throw new NotFoundException('Movie not found');
      }

      const status = await this.reference.findStatusById(dto.statusId, tx);

      if (!status) {
        throw new BadRequestException(`Unknown status id: ${dto.statusId}`);
      }

      await this.movies.updateStatus(id, dto.statusId, tx);
    });

    return this.getById(id);
  }

  private async validateReferences(db: DbClient, refs: ReferenceRequirements): Promise<void> {
    const errors: string[] = [];

    if (refs.certificationId !== undefined) {
      const certification = await this.reference.findCertificationById(refs.certificationId, db);

      if (!certification) {
        errors.push(`Unknown certification id: ${refs.certificationId}`);
      }
    }

    if (refs.originalLanguageCode !== undefined) {
      const language = await this.reference.findLanguageByCode(refs.originalLanguageCode, db);

      if (!language) {
        errors.push(`Unknown original language code: ${refs.originalLanguageCode}`);
      }
    }

    if (refs.statusId !== undefined) {
      const status = await this.reference.findStatusById(refs.statusId, db);

      if (!status) {
        errors.push(`Unknown status id: ${refs.statusId}`);
      }
    }

    if (refs.genreIds && refs.genreIds.length > 0) {
      const found = await this.reference.findGenresByIds(refs.genreIds, db);
      const foundIds = new Set(found.map((genre) => genre.genreId));
      const missing = refs.genreIds.filter((id) => !foundIds.has(id));

      if (missing.length > 0) {
        errors.push(`Unknown genre ids: ${missing.join(', ')}`);
      }
    }

    if (refs.languageCodes && refs.languageCodes.length > 0) {
      const found = await this.reference.findLanguagesByCodes(refs.languageCodes, db);
      const foundCodes = new Set(found.map((language) => language.code));
      const missing = refs.languageCodes.filter((code) => !foundCodes.has(code));

      if (missing.length > 0) {
        errors.push(`Unknown language codes: ${missing.join(', ')}`);
      }
    }

    if (errors.length > 0) {
      throw new BadRequestException(errors.join('; '));
    }
  }

  private optionalString(value: string | null | undefined, field: string): string | undefined {
    if (value === undefined) {
      return undefined;
    }

    if (value === null) {
      throw new BadRequestException(`${field} cannot be null`);
    }

    return value.trim();
  }

  private toResponse(record: MovieDetailRecord): MovieResponse {
    return {
      movieId: record.movie.movieId,
      title: record.movie.title,
      description: record.movie.description,
      durationMinutes: record.movie.durationMinutes,
      releaseDate: record.movie.releaseDate,
      certification: record.certification
        ? {
            certificationId: record.certification.certificationId,
            code: record.certification.code,
            description: record.certification.description,
          }
        : null,
      originalLanguage: record.originalLanguage
        ? { code: record.originalLanguage.code, name: record.originalLanguage.name }
        : null,
      posterUrl: record.movie.posterUrl,
      backdropUrl: record.movie.backdropUrl,
      trailerUrl: record.movie.trailerUrl,
      status: record.status
        ? { statusId: record.status.statusId, name: record.status.name }
        : null,
      genres: record.genres.map((genre) => ({ genreId: genre.genreId, name: genre.name })),
      languages: record.languages.map((language) => ({
        code: language.code,
        name: language.name,
      })),
      createdAt: record.movie.createdAt,
      updatedAt: record.movie.updatedAt,
    };
  }
}
