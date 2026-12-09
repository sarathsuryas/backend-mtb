import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { sql } from 'drizzle-orm';
import { DrizzleService } from '../database/drizzle.service.js';
import { Public } from '../modules/auth/decorators/public.decorator.js';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly drizzle: DrizzleService) {}

  @Public()
  @Get()
  @ApiOkResponse({ schema: { example: { status: 'ok', db: 'up' } } })
  async check(): Promise<{ status: 'ok'; db: 'up' }> {
    await this.drizzle.db.execute(sql`select 1`);
    return { status: 'ok', db: 'up' };
  }
}
