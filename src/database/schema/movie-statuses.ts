import { pgTable, smallint, varchar } from 'drizzle-orm/pg-core';

export const movieStatuses = pgTable('movie_statuses', {
  statusId: smallint('status_id').primaryKey(),
  name: varchar('name', { length: 30 }).notNull().unique(),
});

export type MovieStatus = typeof movieStatuses.$inferSelect;
