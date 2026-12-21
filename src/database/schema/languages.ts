import { pgTable, varchar } from 'drizzle-orm/pg-core';

export const languages = pgTable('languages', {
  code: varchar('code', { length: 10 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull().unique(),
});

export type Language = typeof languages.$inferSelect;
