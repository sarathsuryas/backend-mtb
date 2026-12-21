import { Injectable } from '@nestjs/common';
import { MovieReferenceRepository } from './movie-reference.repository.js';

@Injectable()
export class ReferenceDataService {
  constructor(private readonly reference: MovieReferenceRepository) {}

  listGenres() {
    return this.reference.listGenres();
  }

  listLanguages() {
    return this.reference.listLanguages();
  }
}
