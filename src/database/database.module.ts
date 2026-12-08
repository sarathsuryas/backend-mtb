import { Global, Module } from '@nestjs/common';
import { DrizzleService } from './drizzle.service.js';
import { TransactionManager } from './transaction-manager.service.js';

@Global()
@Module({
  providers: [DrizzleService, TransactionManager],
  exports: [DrizzleService, TransactionManager],
})
export class DatabaseModule {}
