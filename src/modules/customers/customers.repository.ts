import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DrizzleService } from '../../database/drizzle.service.js';
import { customers } from '../../database/schema/index.js';
import type { DbClient } from '../../database/types.js';

export interface NewCustomer {
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
}

@Injectable()
export class CustomersRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async findById(id: number, db: DbClient = this.drizzle.db) {
    const [row] = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
    return row ?? null;
  }

  async findByEmail(email: string, db: DbClient = this.drizzle.db) {
    const [row] = await db.select().from(customers).where(eq(customers.email, email)).limit(1);
    return row ?? null;
  }

  async create(input: NewCustomer, db: DbClient = this.drizzle.db) {
    const [row] = await db.insert(customers).values(input).returning();
    return row;
  }
}
