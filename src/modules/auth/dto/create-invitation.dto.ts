import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsIn, MaxLength } from 'class-validator';

export class CreateInvitationDto {
  @ApiProperty({ example: 'manager@example.com' })
  @IsEmail()
  @MaxLength(150)
  email: string;

  @ApiProperty({ enum: ['MANAGER', 'TICKET_STAFF'], example: 'MANAGER' })
  @IsIn(['MANAGER', 'TICKET_STAFF'])
  role: 'MANAGER' | 'TICKET_STAFF';
}
