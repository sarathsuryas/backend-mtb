import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type * as schema from './schema/index.js';

/** Root database handle bound to the full schema. */
export type Database = NodePgDatabase<typeof schema>;

/** Either the root database or a transaction handle — repositories accept this. */
export type DbClient = Database | Parameters<Parameters<Database['transaction']>[0]>[0];

/** Options accepted by `db.transaction` (e.g. isolation level). */
export type TransactionOptions = NonNullable<Parameters<Database['transaction']>[1]>;
