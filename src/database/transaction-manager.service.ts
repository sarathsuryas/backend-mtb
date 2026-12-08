import { Injectable } from '@nestjs/common';
import { DrizzleService } from './drizzle.service.js';
import type { DbClient, TransactionOptions } from './types.js';

/**
 * Runs a set of repository calls inside a single database transaction.
 * Repositories accept an optional `DbClient` so they can join the transaction.
 */
@Injectable()
export class TransactionManager {
  constructor(private readonly drizzleService: DrizzleService) {}

  run<T>(callback: (tx: DbClient) => Promise<T>, options?: TransactionOptions): Promise<T> {
    return this.drizzleService.db.transaction(callback, options);
  }
}
