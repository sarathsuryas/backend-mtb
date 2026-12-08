import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { AccessTokenPayload, Principal } from './types/principal.js';

@Injectable()
export class AccessTokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  get expiresIn(): string {
    return this.config.get<string>('JWT_EXPIRES_IN', '15m');
  }

  sign(principal: Principal): string {
    const payload: AccessTokenPayload = {
      sub: principal.id,
      actor: principal.actor,
      role: principal.role,
      jti: randomUUID(),
    };

    return this.jwt.sign(payload);
  }
}
