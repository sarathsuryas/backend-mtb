import { bigint, index, pgTable, primaryKey, varchar } from 'drizzle-orm/pg-core';
import { languages } from './languages.js';
import { movies } from './movies.js';

export const movieLanguages = pgTable(
  'movie_languages',
  {
    movieId: bigint('movie_id', { mode: 'number' })
      .notNull()
      .references(() => movies.movieId, { onDelete: 'cascade' }),
    languageCode: varchar('language_code', { length: 10 })
      .notNull()
      .references(() => languages.code, { onDelete: 'restrict' }),
  },
  (table) => [
    primaryKey({ columns: [table.movieId, table.languageCode] }),
    index('movie_languages_language_code_idx').on(table.languageCode),
  ],
);

export type MovieLanguage = typeof movieLanguages.$inferSelect;
