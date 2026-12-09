import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsIn, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ enum: ['customer', 'staff'], example: 'customer' })
  @IsIn(['customer', 'staff'])
  actor: 'customer' | 'staff';

  @ApiProperty({ example: 'jane@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'super-secret-password' })
  @IsString()
  @MinLength(1)
  password: string;
}
