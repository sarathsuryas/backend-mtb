import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateMovieDto {
  @ApiProperty({ example: 'Inception' })
  @IsString()
  @Length(1, 255)
  title: string;

  @ApiPropertyOptional({ example: 'A thief who steals corporate secrets through dream-sharing.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 148 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(32767)
  durationMinutes: number;

  @ApiPropertyOptional({ example: '2010-07-16' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'releaseDate must be in YYYY-MM-DD format' })
  @IsDateString()
  releaseDate?: string;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  certificationId?: number;

  @ApiProperty({ example: 'en' })
  @IsString()
  @Length(2, 10)
  originalLanguageCode: string;

  @ApiProperty({ example: 'https://example.com/poster.jpg' })
  @IsUrl({ require_tld: false })
  posterUrl: string;

  @ApiPropertyOptional({ example: 'https://example.com/backdrop.jpg' })
  @IsOptional()
  @IsUrl({ require_tld: false })
  backdropUrl?: string;

  @ApiPropertyOptional({ example: 'https://example.com/trailer.mp4' })
  @IsOptional()
  @IsUrl({ require_tld: false })
  trailerUrl?: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(32767)
  statusId?: number;

  @ApiPropertyOptional({ type: [Number], example: [1, 2] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Type(() => Number)
  genreIds?: number[];

  @ApiPropertyOptional({ type: [String], example: ['en', 'ml'] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  @MaxLength(10, { each: true })
  languageCodes?: string[];
}
