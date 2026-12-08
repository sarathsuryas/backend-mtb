import { bigint, bigserial, pgEnum, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core';
import { roles } from './roles.js';

export const staffStatus = pgEnum('staff_status', ['ACTIVE', 'INACTIVE']);

export const staff = pgTable('staff', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  email: varchar('email', { length: 150 }).notNull().unique(),
  phone: varchar('phone', { length: 15 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  roleId: bigint('role_id', { mode: 'number' })
    .notNull()
    .references(() => roles.id),
  status: staffStatus('status').notNull().default('ACTIVE'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Staff = typeof staff.$inferSelect;
export type StaffStatus = Staff['status'];
