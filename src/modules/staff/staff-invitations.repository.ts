import { Injectable } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { DrizzleService } from '../../database/drizzle.service.js';
import { roles, staffInvitations } from '../../database/schema/index.js';
import type { DbClient } from '../../database/types.js';

export interface NewStaffInvitation {
  email: string;
  roleId: number;
  tokenHash: string;
  invitedBy: number;
  expiresAt: Date;
}

@Injectable()
export class StaffInvitationsRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async create(input: NewStaffInvitation, db: DbClient = this.drizzle.db) {
    const [row] = await db.insert(staffInvitations).values(input).returning();
    return row;
  }

  async findByTokenHash(tokenHash: string, db: DbClient = this.drizzle.db) {
    const [row] = await db
      .select({ invitation: staffInvitations, roleName: roles.name })
      .from(staffInvitations)
      .innerJoin(roles, eq(staffInvitations.roleId, roles.id))
      .where(eq(staffInvitations.tokenHash, tokenHash))
      .limit(1);

    return row ? { ...row.invitation, roleName: row.roleName } : null;
  }

  async deletePendingByEmail(email: string, db: DbClient = this.drizzle.db) {
    await db
      .delete(staffInvitations)
      .where(and(eq(staffInvitations.email, email), isNull(staffInvitations.acceptedAt)));
  }

  async markAccepted(id: number, db: DbClient = this.drizzle.db) {
    const [row] = await db
      .update(staffInvitations)
      .set({ acceptedAt: new Date() })
      .where(and(eq(staffInvitations.id, id), isNull(staffInvitations.acceptedAt)))
      .returning();

    return row ?? null;
  }
}
