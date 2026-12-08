import { randomBytes } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TransactionManager } from '../../database/transaction-manager.service.js';
import { CustomersRepository } from '../customers/customers.repository.js';
import { RolesRepository } from '../roles/roles.repository.js';
import { StaffInvitationsRepository } from '../staff/staff-invitations.repository.js';
import { StaffRepository } from '../staff/staff.repository.js';
import { AccessTokenService } from './access-token.service.js';
import { MailService } from './mail.service.js';
import { PasswordService } from './password.service.js';
import { RefreshTokenService } from './refresh-token.service.js';
import type { AuthResult } from './types/auth-result.js';
import type { Principal, RequestMeta, RoleName } from './types/principal.js';
import { normalizeEmail } from './utils/email.js';
import { sha256 } from './utils/token-hash.js';
import type { AcceptInvitationDto } from './dto/accept-invitation.dto.js';
import type { CreateInvitationDto } from './dto/create-invitation.dto.js';

export interface CreatedInvitation {
  id: number;
  email: string;
  role: string;
  expiresAt: Date;
}

@Injectable()
export class StaffInvitationService {
  private readonly ttlHours: number;

  constructor(
    private readonly invitations: StaffInvitationsRepository,
    private readonly staff: StaffRepository,
    private readonly customers: CustomersRepository,
    private readonly roles: RolesRepository,
    private readonly passwords: PasswordService,
    private readonly accessTokens: AccessTokenService,
    private readonly refreshTokens: RefreshTokenService,
    private readonly mail: MailService,
    private readonly transactions: TransactionManager,
    config: ConfigService,
  ) {
    this.ttlHours = config.get<number>('INVITATION_TTL_HOURS', 48);
  }

  async create(dto: CreateInvitationDto, inviter: Principal): Promise<CreatedInvitation> {
    const email = normalizeEmail(dto.email);

    const [existingStaff, existingCustomer] = await Promise.all([
      this.staff.findByEmail(email),
      this.customers.findByEmail(email),
    ]);

    if (existingStaff) {
      throw new ConflictException('A staff member with this email already exists');
    }

    if (existingCustomer) {
      throw new ConflictException('This email is already used by a customer');
    }

    const role = await this.roles.findByName(dto.role);

    if (!role) {
      throw new BadRequestException('Unknown role');
    }

    const token = randomBytes(32).toString('hex');
    const tokenHash = sha256(token);
    const expiresAt = new Date(Date.now() + this.ttlHours * 60 * 60 * 1000);

    await this.invitations.deletePendingByEmail(email);

    const invitation = await this.invitations.create({
      email,
      roleId: role.id,
      tokenHash,
      invitedBy: inviter.id,
      expiresAt,
    });

    const inviterRecord = await this.staff.findById(inviter.id);

    await this.mail.sendStaffInvitation({
      to: email,
      role: role.name,
      token,
      expiresAt,
      invitedByName: inviterRecord?.name ?? 'An administrator',
    });

    return { id: invitation.id, email, role: role.name, expiresAt };
  }

  async accept(dto: AcceptInvitationDto, meta: RequestMeta): Promise<AuthResult> {
    const invitation = await this.invitations.findByTokenHash(sha256(dto.token));

    if (!invitation) {
      throw new BadRequestException('Invalid invitation token');
    }

    if (invitation.acceptedAt) {
      throw new BadRequestException('Invitation has already been used');
    }

    if (invitation.expiresAt.getTime() <= Date.now()) {
      throw new BadRequestException('Invitation has expired');
    }

    const existing = await this.staff.findByEmail(invitation.email);

    if (existing) {
      throw new ConflictException('A staff member with this email already exists');
    }

    const passwordHash = await this.passwords.hash(dto.password);

    const member = await this.transactions.run(async (db) => {
      const created = await this.staff.create(
        {
          name: dto.name.trim(),
          email: invitation.email,
          phone: dto.phone,
          passwordHash,
          roleId: invitation.roleId,
        },
        db,
      );

      const accepted = await this.invitations.markAccepted(invitation.id, db);

      if (!accepted) {
        throw new ConflictException('Invitation has already been used');
      }

      return created;
    });

    const role = invitation.roleName as RoleName;
    const principal: Principal = { id: member.id, actor: 'staff', role };
    const next = await this.refreshTokens.issue('staff', member.id, meta);

    return {
      accessToken: this.accessTokens.sign(principal),
      refreshToken: next.token,
      tokenType: 'Bearer',
      expiresIn: this.accessTokens.expiresIn,
      user: {
        id: member.id,
        actor: 'staff',
        name: member.name,
        email: member.email,
        role,
      },
    };
  }
}
