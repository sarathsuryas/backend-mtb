import { Injectable } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { DrizzleService } from '../../database/drizzle.service.js';
import { refreshTokens, type ActorType } from '../../database/schema/index.js';
import type { DbClient } from '../../database/types.js';

export interface NewRefreshToken {
  tokenHash: string;
  actor: ActorType;
  subjectId: number;
  familyId: string;
  expiresAt: Date;
  userAgent?: string;
  ip?: string;
}

@Injectable()
export class RefreshTokensRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async create(input: NewRefreshToken, db: DbClient = this.drizzle.db) {
    const [row] = await db.insert(refreshTokens).values(input).returning();
    return row;
  }

  async findByTokenHash(tokenHash: string, db: DbClient = this.drizzle.db) {
    const [row] = await db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .limit(1);

    return row ?? null;
  }

  /** Revokes an active token as part of rotation; returns false if it was already revoked. */
  async claim(id: number, replacedByHash: string, db: DbClient = this.drizzle.db) {
    const rows = await db
      .update(refreshTokens)
      .set({ revokedAt: new Date(), replacedByHash })
      .where(and(eq(refreshTokens.id, id), isNull(refreshTokens.revokedAt)))
      .returning({ id: refreshTokens.id });

    return rows.length > 0;
  }

  async revokeByTokenHash(tokenHash: string, db: DbClient = this.drizzle.db) {
    await db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(and(eq(refreshTokens.tokenHash, tokenHash), isNull(refreshTokens.revokedAt)));
  }

  async revokeFamily(familyId: string, db: DbClient = this.drizzle.db) {
    await db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(and(eq(refreshTokens.familyId, familyId), isNull(refreshTokens.revokedAt)));
  }
}
