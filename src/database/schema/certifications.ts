import { bigserial, pgTable, varchar } from 'drizzle-orm/pg-core';

export const certifications = pgTable('certifications', {
  certificationId: bigserial('certification_id', { mode: 'number' }).primaryKey(),
  code: varchar('code', { length: 10 }).notNull().unique(),
  description: varchar('description', { length: 255 }),
});

export type Certification = typeof certifications.$inferSelect;
