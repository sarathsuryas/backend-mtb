import { Module } from '@nestjs/common';
import { MovieReferenceRepository } from './movie-reference.repository.js';
import { MoviesController } from './movies.controller.js';
import { MoviesRepository } from './movies.repository.js';
import { MoviesService } from './movies.service.js';
import { ReferenceDataController } from './reference-data.controller.js';
import { ReferenceDataService } from './reference-data.service.js';

@Module({
  controllers: [MoviesController, ReferenceDataController],
  providers: [MoviesService, ReferenceDataService, MoviesRepository, MovieReferenceRepository],
})
export class MoviesModule {}
