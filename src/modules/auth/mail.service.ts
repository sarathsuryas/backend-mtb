import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';

export interface StaffInvitationEmail {
  to: string;
  role: string;
  token: string;
  expiresAt: Date;
  invitedByName: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;
  private readonly driver: 'log' | 'smtp';
  private readonly from: string;
  private readonly frontendUrl: string;

  constructor(config: ConfigService) {
    this.driver = config.get<'log' | 'smtp'>('MAIL_DRIVER', 'log');
    this.from = config.get<string>('MAIL_FROM', 'no-reply@movie-ticket-booking.local');
    this.frontendUrl = config.get<string>('FRONTEND_URL', 'http://localhost:3000');

    if (this.driver === 'smtp') {
      const port = config.get<number>('SMTP_PORT', 587);
      const user = config.get<string>('SMTP_USER');

      this.transporter = nodemailer.createTransport({
        host: config.getOrThrow<string>('SMTP_HOST'),
        port,
        secure: port === 465,
        auth: user ? { user, pass: config.getOrThrow<string>('SMTP_PASS') } : undefined,
      });
    } else {
      this.transporter = nodemailer.createTransport({ jsonTransport: true });
    }
  }

  async sendStaffInvitation(email: StaffInvitationEmail): Promise<void> {
    const link = `${this.frontendUrl}/accept-invitation?token=${email.token}`;
    const roleLabel = email.role.replace('_', ' ').toLowerCase();
    const expires = email.expiresAt.toUTCString();

    await this.transporter.sendMail({
      from: this.from,
      to: email.to,
      subject: `You have been invited as ${roleLabel}`,
      text: [
        `Hello,`,
        ``,
        `${email.invitedByName} invited you to join the movie ticket booking team as ${roleLabel}.`,
        ``,
        `Accept your invitation: ${link}`,
        ``,
        `This link expires on ${expires}.`,
      ].join('\n'),
      html: [
        `<p>Hello,</p>`,
        `<p>${email.invitedByName} invited you to join the movie ticket booking team as <strong>${roleLabel}</strong>.</p>`,
        `<p><a href="${link}">Accept your invitation</a></p>`,
        `<p>This link expires on ${expires}.</p>`,
      ].join(''),
    });

    if (this.driver === 'log') {
      this.logger.log(`Staff invitation for ${email.to}: ${link}`);
    }
  }
}
