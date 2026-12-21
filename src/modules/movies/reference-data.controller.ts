import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator.js';
import { ReferenceDataService } from './reference-data.service.js';

@ApiTags('reference')
@Controller()
export class ReferenceDataController {
  constructor(private readonly reference: ReferenceDataService) {}

  @Public()
  @Get('genres')
  @ApiOperation({ summary: 'List available genres' })
  @ApiOkResponse({ description: 'Available genres.' })
  listGenres() {
    return this.reference.listGenres();
  }

  @Public()
  @Get('languages')
  @ApiOperation({ summary: 'List available languages' })
  @ApiOkResponse({ description: 'Available languages.' })
  listLanguages() {
    return this.reference.listLanguages();
  }
}
