import { plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  Min,
  isURL,
  validateSync,
} from 'class-validator';

export enum NodeEnv {
  Development = 'development',
  Test = 'test',
  Production = 'production',
}

/**
 * Every setting the backend needs, with its rules.
 * Checked once at startup: a missing or wrong value stops the backend
 * with a clear message instead of failing later.
 */
export class EnvironmentVariables {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 4000;

  @IsString()
  @IsNotEmpty()
  TZ!: string;

  @IsString()
  @IsNotEmpty()
  APP_TIMEZONE!: string;

  @Matches(/^postgres(ql)?:\/\//, { message: 'DATABASE_URL must start with postgresql://' })
  DATABASE_URL!: string;

  
  @Matches(/^rediss?:\/\//, { message: 'REDIS_URL must start with redis://' })
  REDIS_URL!: string;

  @IsUrl({ require_tld: false })
  ORGANIZATION_APP_URL!: string;

  @IsUrl({ require_tld: false })
  JOBSEEKER_APP_URL!: string;

  @IsUrl({ require_tld: false })
  PLATFORM_ADMIN_APP_URL!: string;

  /** Comma-separated list of website addresses allowed to call the backend */
  @IsString()
  @IsNotEmpty()
  CORS_ORIGINS!: string;

  @Matches(/^rediss?:\/\//, { message: 'REDIS_URL must start with redis://' })
  REDIS_URL!: string;

  @IsString()
  @IsNotEmpty()
  SMTP_HOST!: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  SMTP_PORT!: number;

  @IsOptional()
  @IsString()
  SMTP_USER?: string;

  @IsOptional()
  @IsString()
  SMTP_PASSWORD?: string;

  @IsString()
  @IsNotEmpty()
  MAIL_FROM!: string;
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const env = plainToInstance(EnvironmentVariables, config, { enableImplicitConversion: true });
  const errors = validateSync(env, { skipMissingProperties: false });
  const messages = errors.flatMap((error) => Object.values(error.constraints ?? {}));

  const badOrigins = (env.CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => !isURL(origin, { require_tld: false }));
  if (env.CORS_ORIGINS && badOrigins.length > 0) {
    messages.push(`CORS_ORIGINS has invalid addresses: ${badOrigins.join(', ')}`);
  }

  const mailpitHosts = ['localhost', '127.0.0.1', 'mailpit'];
  if (
    env.NODE_ENV !== NodeEnv.Production &&
    env.SMTP_HOST &&
    !mailpitHosts.includes(env.SMTP_HOST)
  ) {
    messages.push(
      'SMTP_HOST must be Mailpit (localhost) outside production, so no real email is sent',
    );
  }

  if (messages.length > 0) {
    throw new Error(`Invalid environment settings in .env:\n- ${messages.join('\n- ')}`);
  }
  return env;
}