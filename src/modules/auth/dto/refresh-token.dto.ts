import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({ description: 'The refresh token returned by login/register/refresh.' })
  @IsString()
  @MinLength(1)
  refreshToken: string;
}
