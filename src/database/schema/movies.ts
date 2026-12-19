import { sql } from 'drizzle-orm';
import {
  bigint,
  bigserial,
  check,
  date,
  index,
  pgTable,
  smallint,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';
import { certifications } from './certifications.js';
import { languages } from './languages.js';
import { movieStatuses } from './movie-statuses.js';

export const movies = pgTable(
  'movies',
  {
    movieId: bigserial('movie_id', { mode: 'number' }).primaryKey(),
    title: varchar('title', { length: 255 }).notNull(),
    description: text('description'),
    durationMinutes: smallint('duration_minutes').notNull(),
    releaseDate: date('release_date'),
    certificationId: bigint('certification_id', { mode: 'number' }).references(
      () => certifications.certificationId,
      { onDelete: 'restrict' },
    ),
    originalLanguageCode: varchar('original_language_code', { length: 10 }).references(
      () => languages.code,
      { onDelete: 'restrict' },
    ),
    posterUrl: text('poster_url').notNull(),
    backdropUrl: text('backdrop_url'),
    trailerUrl: text('trailer_url'),
    statusId: smallint('status_id').references(() => movieStatuses.statusId, {
      onDelete: 'restrict',
    }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    check('movies_duration_minutes_check', sql`${table.durationMinutes} > 0`),
    index('movies_certification_id_idx').on(table.certificationId),
    index('movies_original_language_code_idx').on(table.originalLanguageCode),
    index('movies_status_id_idx').on(table.statusId),
    index('movies_title_idx').on(table.title),
    index('movies_release_date_idx').on(table.releaseDate),
  ],
);

export type Movie = typeof movies.$inferSelect;
