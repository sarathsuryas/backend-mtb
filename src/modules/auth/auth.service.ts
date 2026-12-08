import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CustomersRepository } from '../customers/customers.repository.js';
import { StaffRepository } from '../staff/staff.repository.js';
import { AccessTokenService } from './access-token.service.js';
import { PasswordService } from './password.service.js';
import { RefreshTokenService, type IssuedRefreshToken } from './refresh-token.service.js';
import type { AuthResult, AuthenticatedUser } from './types/auth-result.js';
import type { Principal, RequestMeta, RoleName } from './types/principal.js';
import { normalizeEmail } from './utils/email.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterCustomerDto } from './dto/register-customer.dto.js';
import type { RefreshTokenDto } from './dto/refresh-token.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly customers: CustomersRepository,
    private readonly staff: StaffRepository,
    private readonly passwords: PasswordService,
    private readonly accessTokens: AccessTokenService,
    private readonly refreshTokens: RefreshTokenService,
  ) {}

  async registerCustomer(dto: RegisterCustomerDto, meta: RequestMeta): Promise<AuthResult> {
    const email = normalizeEmail(dto.email);

    const [existingCustomer, existingStaff] = await Promise.all([
      this.customers.findByEmail(email),
      this.staff.findByEmail(email),
    ]);

    if (existingCustomer || existingStaff) {
      throw new ConflictException('Email is already registered');
    }

    const passwordHash = await this.passwords.hash(dto.password);
    const customer = await this.customers.create({
      name: dto.name.trim(),
      email,
      phone: dto.phone,
      passwordHash,
    });

    return this.issueSession({ id: customer.id, actor: 'customer' }, meta, {
      id: customer.id,
      actor: 'customer',
      name: customer.name,
      email: customer.email,
    });
  }

  async login(dto: LoginDto, meta: RequestMeta): Promise<AuthResult> {
    const email = normalizeEmail(dto.email);

    if (dto.actor === 'customer') {
      const customer = await this.customers.findByEmail(email);
      const valid = customer && (await this.passwords.verify(dto.password, customer.passwordHash));

      if (!customer || !valid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      return this.issueSession({ id: customer.id, actor: 'customer' }, meta, {
        id: customer.id,
        actor: 'customer',
        name: customer.name,
        email: customer.email,
      });
    }

    const member = await this.staff.findByEmailWithRole(email);
    const valid = member && (await this.passwords.verify(dto.password, member.passwordHash));

    if (!member || !valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (member.status !== 'ACTIVE') {
      throw new ForbiddenException('Account is inactive');
    }

    const role = member.role as RoleName;

    return this.issueSession({ id: member.id, actor: 'staff', role }, meta, {
      id: member.id,
      actor: 'staff',
      name: member.name,
      email: member.email,
      role,
    });
  }

  async refresh(dto: RefreshTokenDto, meta: RequestMeta): Promise<AuthResult> {
    const { previous, next } = await this.refreshTokens.rotate(dto.refreshToken, meta);

    if (previous.actor === 'customer') {
      const customer = await this.customers.findById(previous.subjectId);

      if (!customer) {
        await this.refreshTokens.revokeFamily(previous.familyId);
        throw new UnauthorizedException('Account no longer exists');
      }

      return this.buildResult(
        { id: customer.id, actor: 'customer' },
        next,
        {
          id: customer.id,
          actor: 'customer',
          name: customer.name,
          email: customer.email,
        },
      );
    }

    const member = await this.staff.findByIdWithRole(previous.subjectId);

    if (!member || member.status !== 'ACTIVE') {
      await this.refreshTokens.revokeFamily(previous.familyId);
      throw new UnauthorizedException('Account is inactive');
    }

    const role = member.role as RoleName;

    return this.buildResult({ id: member.id, actor: 'staff', role }, next, {
      id: member.id,
      actor: 'staff',
      name: member.name,
      email: member.email,
      role,
    });
  }

  async logout(dto: RefreshTokenDto): Promise<void> {
    await this.refreshTokens.revoke(dto.refreshToken);
  }

  private async issueSession(
    principal: Principal,
    meta: RequestMeta,
    user: AuthenticatedUser,
  ): Promise<AuthResult> {
    const next = await this.refreshTokens.issue(principal.actor, principal.id, meta);
    return this.buildResult(principal, next, user);
  }

  private buildResult(
    principal: Principal,
    next: IssuedRefreshToken,
    user: AuthenticatedUser,
  ): AuthResult {
    return {
      accessToken: this.accessTokens.sign(principal),
      refreshToken: next.token,
      tokenType: 'Bearer',
      expiresIn: this.accessTokens.expiresIn,
      user,
    };
  }
}
