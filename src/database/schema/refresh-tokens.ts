import {
  bigint,
  bigserial,
  char,
  index,
  pgEnum,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

export const actorType = pgEnum('actor_type', ['customer', 'staff']);

export const refreshTokens = pgTable(
  'refresh_tokens',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    tokenHash: char('token_hash', { length: 64 }).notNull().unique(),
    actor: actorType('actor').notNull(),
    subjectId: bigint('subject_id', { mode: 'number' }).notNull(),
    familyId: uuid('family_id').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    replacedByHash: char('replaced_by_hash', { length: 64 }),
    userAgent: varchar('user_agent', { length: 255 }),
    ip: varchar('ip', { length: 45 }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('refresh_tokens_subject_idx').on(table.actor, table.subjectId)],
);

export type RefreshToken = typeof refreshTokens.$inferSelect;
export type ActorType = RefreshToken['actor'];
