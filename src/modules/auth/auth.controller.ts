import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthService } from './auth.service.js';
import { StaffInvitationService, type CreatedInvitation } from './staff-invitation.service.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { Public } from './decorators/public.decorator.js';
import { Roles } from './decorators/roles.decorator.js';
import { AcceptInvitationDto } from './dto/accept-invitation.dto.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { RegisterCustomerDto } from './dto/register-customer.dto.js';
import type { AuthResult } from './types/auth-result.js';
import type { Principal, RequestMeta } from './types/principal.js';

function requestMeta(request: Request): RequestMeta {
  const userAgent = request.headers['user-agent'];

  return {
    userAgent: typeof userAgent === 'string' ? userAgent.slice(0, 255) : undefined,
    ip: request.ip,
  };
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly invitations: StaffInvitationService,
  ) {}

  @Public()
  @Post('customer/register')
  @ApiCreatedResponse({ description: 'Customer registered and signed in.' })
  registerCustomer(
    @Body() dto: RegisterCustomerDto,
    @Req() request: Request,
  ): Promise<AuthResult> {
    return this.auth.registerCustomer(dto, requestMeta(request));
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiOkResponse({ description: 'Access and refresh tokens.' })
  login(@Body() dto: LoginDto, @Req() request: Request): Promise<AuthResult> {
    return this.auth.login(dto, requestMeta(request));
  }

  @Public()
  @Post('refresh')
  @HttpCode(200)
  @ApiOkResponse({ description: 'Rotated access and refresh tokens.' })
  refresh(@Body() dto: RefreshTokenDto, @Req() request: Request): Promise<AuthResult> {
    return this.auth.refresh(dto, requestMeta(request));
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Body() dto: RefreshTokenDto): Promise<void> {
    return this.auth.logout(dto);
  }

  @Roles('ADMIN')
  @Post('staff/invitation')
  @ApiBearerAuth()
  @ApiCreatedResponse({ description: 'Invitation created and emailed.' })
  inviteStaff(
    @Body() dto: CreateInvitationDto,
    @CurrentUser() inviter: Principal,
  ): Promise<CreatedInvitation> {
    return this.invitations.create(dto, inviter);
  }

  @Public()
  @Post('staff/invitation/accept')
  @ApiCreatedResponse({ description: 'Staff account created and signed in.' })
  acceptInvitation(
    @Body() dto: AcceptInvitationDto,
    @Req() request: Request,
  ): Promise<AuthResult> {
    return this.invitations.accept(dto, requestMeta(request));
  }
}
