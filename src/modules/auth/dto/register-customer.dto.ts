import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Length, Matches, MaxLength, MinLength } from 'class-validator';

export class RegisterCustomerDto {
  @ApiProperty({ example: 'Jane Doe' })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiProperty({ example: 'jane@example.com' })
  @IsEmail()
  @MaxLength(150)
  email: string;

  @ApiProperty({ example: '+919876543210' })
  @Matches(/^\+?[0-9]{6,14}$/, { message: 'phone must be a valid phone number with at most 15 characters' })
  phone: string;

  @ApiProperty({ example: 'super-secret-password', minLength: 8, maxLength: 72 })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}
