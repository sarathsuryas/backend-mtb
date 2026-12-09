import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DrizzleService } from '../../database/drizzle.service.js';
import { roles, staff } from '../../database/schema/index.js';
import type { DbClient } from '../../database/types.js';

export interface NewStaff {
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  roleId: number;
}

@Injectable()
export class StaffRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async findById(id: number, db: DbClient = this.drizzle.db) {
    const [row] = await db.select().from(staff).where(eq(staff.id, id)).limit(1);
    return row ?? null;
  }

  async findByIdWithRole(id: number, db: DbClient = this.drizzle.db) {
    const [row] = await db
      .select({ staff, roleName: roles.name })
      .from(staff)
      .innerJoin(roles, eq(staff.roleId, roles.id))
      .where(eq(staff.id, id))
      .limit(1);

    return row ? { ...row.staff, role: row.roleName } : null;
  }

  async findByEmail(email: string, db: DbClient = this.drizzle.db) {
    const [row] = await db.select().from(staff).where(eq(staff.email, email)).limit(1);
    return row ?? null;
  }

  async findByEmailWithRole(email: string, db: DbClient = this.drizzle.db) {
    const [row] = await db
      .select({ staff, roleName: roles.name })
      .from(staff)
      .innerJoin(roles, eq(staff.roleId, roles.id))
      .where(eq(staff.email, email))
      .limit(1);

    return row ? { ...row.staff, role: row.roleName } : null;
  }

  async create(input: NewStaff, db: DbClient = this.drizzle.db) {
    const [row] = await db.insert(staff).values(input).returning();
    return row;
  }
}
