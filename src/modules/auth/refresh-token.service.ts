import { randomBytes, randomUUID } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ActorType, RefreshToken } from '../../database/schema/index.js';
import { RefreshTokensRepository } from '../refresh-tokens/refresh-tokens.repository.js';
import { sha256 } from './utils/token-hash.js';
import type { RequestMeta } from './types/principal.js';

export interface IssuedRefreshToken {
  token: string;
  tokenHash: string;
  familyId: string;
  expiresAt: Date;
}

export interface RotatedRefreshToken {
  previous: RefreshToken;
  next: IssuedRefreshToken;
}

@Injectable()
export class RefreshTokenService {
  private readonly ttlDays: number;

  constructor(
    private readonly repository: RefreshTokensRepository,
    config: ConfigService,
  ) {
    this.ttlDays = config.get<number>('REFRESH_TOKEN_TTL_DAYS', 30);
  }

  async issue(
    actor: ActorType,
    subjectId: number,
    meta: RequestMeta = {},
    familyId?: string,
  ): Promise<IssuedRefreshToken> {
    const token = randomBytes(32).toString('hex');
    const tokenHash = sha256(token);
    const family = familyId ?? randomUUID();
    const expiresAt = new Date(Date.now() + this.ttlDays * 24 * 60 * 60 * 1000);

    await this.repository.create({
      tokenHash,
      actor,
      subjectId,
      familyId: family,
      expiresAt,
      userAgent: meta.userAgent,
      ip: meta.ip,
    });

    return { token, tokenHash, familyId: family, expiresAt };
  }

  /**
   * Rotates a refresh token: revokes the presented token and issues a new one in
   * the same family. A reused (already revoked) token revokes the whole family.
   */
  async rotate(presentedToken: string, meta: RequestMeta = {}): Promise<RotatedRefreshToken> {
    const previous = await this.repository.findByTokenHash(sha256(presentedToken));

    if (!previous) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (previous.revokedAt) {
      await this.repository.revokeFamily(previous.familyId);
      throw new UnauthorizedException('Refresh token has already been used');
    }

    if (previous.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException('Refresh token has expired');
    }

    const next = await this.issue(previous.actor, previous.subjectId, meta, previous.familyId);
    const claimed = await this.repository.claim(previous.id, next.tokenHash);

    if (!claimed) {
      await this.repository.revokeFamily(previous.familyId);
      throw new UnauthorizedException('Refresh token has already been used');
    }

    return { previous, next };
  }

  async revoke(presentedToken: string): Promise<void> {
    await this.repository.revokeByTokenHash(sha256(presentedToken));
  }

  async revokeFamily(familyId: string): Promise<void> {
    await this.repository.revokeFamily(familyId);
  }
}
