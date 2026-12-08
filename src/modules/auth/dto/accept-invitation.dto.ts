import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, Matches, MaxLength, MinLength } from 'class-validator';

export class AcceptInvitationDto {
  @ApiProperty({ description: 'Token from the invitation email.' })
  @IsString()
  @Matches(/^[a-f0-9]{64}$/, { message: 'token must be a 64-character hex string' })
  token: string;

  @ApiProperty({ example: 'Sam Manager' })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiProperty({ example: '+919876543210' })
  @Matches(/^\+?[0-9]{6,14}$/, { message: 'phone must be a valid phone number with at most 15 characters' })
  phone: string;

  @ApiProperty({ example: 'super-secret-password', minLength: 8, maxLength: 72 })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}
