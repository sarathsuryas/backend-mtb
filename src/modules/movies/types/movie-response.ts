export interface CertificationResponse {
  certificationId: number;
  code: string;
  description: string | null;
}

export interface LanguageResponse {
  code: string;
  name: string;
}

export interface GenreResponse {
  genreId: number;
  name: string;
}

export interface MovieStatusResponse {
  statusId: number;
  name: string;
}

export interface MovieResponse {
  movieId: number;
  title: string;
  description: string | null;
  durationMinutes: number;
  releaseDate: string | null;
  certification: CertificationResponse | null;
  originalLanguage: LanguageResponse | null;
  posterUrl: string;
  backdropUrl: string | null;
  trailerUrl: string | null;
  status: MovieStatusResponse | null;
  genres: GenreResponse[];
  languages: LanguageResponse[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MovieListResponse {
  items: MovieResponse[];
  total: number;
  page: number;
  limit: number;
}
