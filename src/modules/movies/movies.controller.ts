import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CreateMovieDto } from './dto/create-movie.dto.js';
import { ListMoviesQueryDto } from './dto/list-movies-query.dto.js';
import { UpdateMovieStatusDto } from './dto/update-movie-status.dto.js';
import { UpdateMovieDto } from './dto/update-movie.dto.js';
import { MoviesService } from './movies.service.js';

@ApiTags('movies')
@Controller('movies')
export class MoviesController {
  constructor(private readonly movies: MoviesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List movies' })
  @ApiOkResponse({ description: 'Paginated list of movies.' })
  list(@Query() query: ListMoviesQueryDto) {
    return this.movies.list(query);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get movie details' })
  @ApiOkResponse({ description: 'Movie details.' })
  getById(@Param('id', ParseIntPipe) id: number) {
    return this.movies.getById(id);
  }

  @Post()
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Create movie' })
  @ApiCreatedResponse({ description: 'Movie created.' })
  create(@Body() dto: CreateMovieDto) {
    return this.movies.create(dto);
  }

  @Patch(':id/status')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Update movie status' })
  @ApiOkResponse({ description: 'Movie status updated.' })
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMovieStatusDto) {
    return this.movies.updateStatus(id, dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Update movie' })
  @ApiOkResponse({ description: 'Movie updated.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMovieDto) {
    return this.movies.update(id, dto);
  }
}
