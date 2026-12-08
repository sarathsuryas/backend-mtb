import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DrizzleService } from '../../database/drizzle.service.js';
import { roles } from '../../database/schema/index.js';
import type { DbClient } from '../../database/types.js';

@Injectable()
export class RolesRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async findById(id: number, db: DbClient = this.drizzle.db) {
    const [row] = await db.select().from(roles).where(eq(roles.id, id)).limit(1);
    return row ?? null;
  }

  async findByName(name: string, db: DbClient = this.drizzle.db) {
    const [row] = await db.select().from(roles).where(eq(roles.name, name)).limit(1);
    return row ?? null;
  }
}
