import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class UpdateMovieStatusDto {
  @ApiProperty({ example: 2, description: 'Target movie status id.' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(32767)
  statusId: number;
}
