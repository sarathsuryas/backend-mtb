import { bigint, index, pgTable, primaryKey } from 'drizzle-orm/pg-core';
import { genres } from './genres.js';
import { movies } from './movies.js';

export const movieGenres = pgTable(
  'movie_genres',
  {
    movieId: bigint('movie_id', { mode: 'number' })
      .notNull()
      .references(() => movies.movieId, { onDelete: 'cascade' }),
    genreId: bigint('genre_id', { mode: 'number' })
      .notNull()
      .references(() => genres.genreId, { onDelete: 'restrict' }),
  },
  (table) => [
    primaryKey({ columns: [table.movieId, table.genreId] }),
    index('movie_genres_genre_id_idx').on(table.genreId),
  ],
);

export type MovieGenre = typeof movieGenres.$inferSelect;
