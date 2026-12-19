import { Injectable } from '@nestjs/common';
import { asc, eq, inArray } from 'drizzle-orm';
import { DrizzleService } from '../../database/drizzle.service.js';
import { certifications, genres, languages, movieStatuses } from '../../database/schema/index.js';
import type { DbClient } from '../../database/types.js';

@Injectable()
export class MovieReferenceRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async listGenres(db: DbClient = this.drizzle.db) {
    return db.select().from(genres).orderBy(asc(genres.name));
  }

  async listLanguages(db: DbClient = this.drizzle.db) {
    return db.select().from(languages).orderBy(asc(languages.name));
  }

  async findGenresByIds(ids: number[], db: DbClient = this.drizzle.db) {
    if (ids.length === 0) {
      return [];
    }

    return db.select().from(genres).where(inArray(genres.genreId, ids));
  }

  async findLanguagesByCodes(codes: string[], db: DbClient = this.drizzle.db) {
    if (codes.length === 0) {
      return [];
    }

    return db.select().from(languages).where(inArray(languages.code, codes));
  }

  async findLanguageByCode(code: string, db: DbClient = this.drizzle.db) {
    const [row] = await db.select().from(languages).where(eq(languages.code, code)).limit(1);
    return row ?? null;
  }

  async findCertificationById(id: number, db: DbClient = this.drizzle.db) {
    const [row] = await db
      .select()
      .from(certifications)
      .where(eq(certifications.certificationId, id))
      .limit(1);
    return row ?? null;
  }

  async findStatusById(id: number, db: DbClient = this.drizzle.db) {
    const [row] = await db
      .select()
      .from(movieStatuses)
      .where(eq(movieStatuses.statusId, id))
      .limit(1);
    return row ?? null;
  }
}
