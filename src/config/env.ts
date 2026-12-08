import { plainToInstance, Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  validateSync,
  type ValidationError,
} from 'class-validator';

export enum Environment {
  Development = 'development',
  Test = 'test',
  Production = 'production',
}

export class EnvironmentVariables {
  @IsEnum(Environment)
  @IsOptional()
  NODE_ENV: Environment = Environment.Development;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  PORT = 3000;

  @IsString()
  @IsNotEmpty()
  DATABASE_URL: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  DATABASE_POOL_MAX = 10;

  @IsString()
  @MinLength(32)
  JWT_SECRET: string;

  @IsString()
  @IsOptional()
  JWT_EXPIRES_IN = '15m';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  REFRESH_TOKEN_TTL_DAYS = 30;

  @Type(() => Number)
  @IsInt()
  @Min(4)
  @Max(15)
  @IsOptional()
  BCRYPT_ROUNDS = 12;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  INVITATION_TTL_HOURS = 48;

  @IsString()
  @IsOptional()
  FRONTEND_URL = 'http://localhost:3000';

  @IsIn(['log', 'smtp'])
  @IsOptional()
  MAIL_DRIVER: 'log' | 'smtp' = 'log';

  @IsString()
  @IsOptional()
  MAIL_FROM = 'no-reply@movie-ticket-booking.local';

  @IsString()
  @IsOptional()
  SMTP_HOST?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  SMTP_PORT = 587;

  @IsString()
  @IsOptional()
  SMTP_USER?: string;

  @IsString()
  @IsOptional()
  SMTP_PASS?: string;

  // Used only by the seed script, never required by the running app.
  @IsString()
  @IsOptional()
  ADMIN_EMAIL?: string;

  @IsString()
  @IsOptional()
  ADMIN_PASSWORD?: string;

  @IsString()
  @IsOptional()
  ADMIN_NAME?: string;
}

function formatErrors(errors: ValidationError[]): string {
  return errors
    .map((error) => {
      const constraints = error.constraints ? Object.values(error.constraints) : [];
      return `- ${error.property}: ${constraints.join(', ')}`;
    })
    .join('\n');
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validated, { skipMissingProperties: false });

  if (errors.length > 0) {
    throw new Error(`Invalid environment configuration:\n${formatErrors(errors)}`);
  }

  if (validated.MAIL_DRIVER === 'smtp' && !validated.SMTP_HOST) {
    throw new Error('Invalid environment configuration:\n- SMTP_HOST: SMTP_HOST is required when MAIL_DRIVER=smtp');
  }

  return validated;
}
