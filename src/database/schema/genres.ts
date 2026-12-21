import { bigserial, pgTable, varchar } from 'drizzle-orm/pg-core';

export const genres = pgTable('genres', {
  genreId: bigserial('genre_id', { mode: 'number' }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull().unique(),
});

export type Genre = typeof genres.$inferSelect;
