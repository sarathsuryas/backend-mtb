import { bigint, bigserial, char, index, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core';
import { roles } from './roles.js';
import { staff } from './staff.js';

export const staffInvitations = pgTable(
  'staff_invitations',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    email: varchar('email', { length: 150 }).notNull(),
    roleId: bigint('role_id', { mode: 'number' })
      .notNull()
      .references(() => roles.id),
    tokenHash: char('token_hash', { length: 64 }).notNull().unique(),
    invitedBy: bigint('invited_by', { mode: 'number' })
      .notNull()
      .references(() => staff.id),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    acceptedAt: timestamp('accepted_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('staff_invitations_email_idx').on(table.email)],
);

export type StaffInvitation = typeof staffInvitations.$inferSelect;
