
import { Injectable, BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import { createHash, randomInt } from 'node:crypto';

import { PrismaService } from '../../../database/prisma.service';
import { RedisService } from '../../../database/redis.service';
import { EmailService } from '../../../shared/notifications/email/email.service';
import { renderEmail } from '../../../shared/notifications/email/render-email';

import { PasswordService } from './password.service';

const CODE_TTL_SECONDS = 10 * 60;
const MAX_ATTEMPTS = 5;

const RESEND_COOLDOWN_SECONDS = 60;
const RESEND_WINDOW_SECONDS = 60 * 60;
const RESEND_LIMIT = 5;

const GENERIC_RESPONSE =
  'If an account exists with this email, password reset instructions have been sent.';

const INVALID_CODE_MESSAGE = 'The code is incorrect or has expired';

const RATE_LIMIT_MESSAGE =
  'Please wait before requesting another password reset code.';

// Atomically reserve a resend request and enforce the hourly limit.
const RESERVE_REQUEST_SCRIPT = `
local cooldown = redis.call(
  'SET',
  KEYS[1],
  '1',
  'EX',
  ARGV[1],
  'NX'
)

if not cooldown then
  return 0
end

local count = redis.call('INCR', KEYS[2])

if count == 1 then
  redis.call('EXPIRE', KEYS[2], ARGV[2])
end

if count > tonumber(ARGV[3]) then
  redis.call('DEL', KEYS[1])
  return -1
end

return count
`;

// Roll back the rate-limit reservation if email sending fails.
const ROLLBACK_REQUEST_SCRIPT = `
redis.call('DEL', KEYS[1])

if redis.call('EXISTS', KEYS[2]) == 1 then
  redis.call('DECR', KEYS[2])
end

return 1
`;

// Atomically validate and consume the reset code.
const VERIFY_CODE_SCRIPT = `
local savedHash = redis.call('GET', KEYS[1])

if not savedHash then
  return -1
end

if savedHash == ARGV[1] then
  redis.call('DEL', KEYS[1], KEYS[2])
  return 1
end

local attempts = redis.call('INCR', KEYS[2])

if attempts == 1 then
  redis.call('EXPIRE', KEYS[2], tonumber(ARGV[2]))
end

if attempts >= tonumber(ARGV[3]) then
  redis.call('DEL', KEYS[1], KEYS[2])
end

return 0
`;

@Injectable()
export class PasswordResetService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly emailService: EmailService,
    private readonly passwordService: PasswordService,
  ) {}

  async requestReset(email: string): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await this.prisma.appUser.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || user.status !== 'VERIFIED') {
      return { message: GENERIC_RESPONSE };
    }

    const cooldownKey = this.cooldownKey(normalizedEmail);
    const resendsKey = this.resendsKey(normalizedEmail);

    const reservation = Number(
      await this.redis.eval(
        RESERVE_REQUEST_SCRIPT,
        2,
        cooldownKey,
        resendsKey,
        RESEND_COOLDOWN_SECONDS,
        RESEND_WINDOW_SECONDS,
        RESEND_LIMIT,
      ),
    );

    if (reservation === 0 || reservation === -1) {
      throw new HttpException(RATE_LIMIT_MESSAGE, HttpStatus.TOO_MANY_REQUESTS);
    }

    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');

    const codeHash = this.hashCode(code);
    const codeKey = this.codeKey(normalizedEmail);
    const attemptsKey = this.attemptsKey(normalizedEmail);

    try {
      await this.redis
        .multi()
        .set(codeKey, codeHash, 'EX', CODE_TTL_SECONDS)
        .del(attemptsKey)
        .exec();

      const content = renderEmail({
        title: 'Reset your password',
        content: [
          'Use this code to reset your iydeed account password:',
          { code },
          'This code expires in 10 minutes.',
          'If you did not request a password reset, you can ignore this email.',
        ],
      });

      await this.emailService.send({
        to: normalizedEmail,
        subject: 'Your iydeed password reset code',
        ...content,
      });
    } catch (error) {
      await this.redis.del(codeKey, attemptsKey);

      await this.redis.eval(
        ROLLBACK_REQUEST_SCRIPT,
        2,
        cooldownKey,
        resendsKey,
      );

      throw error;
    }

    return { message: GENERIC_RESPONSE };
  }

  async resetPassword(
    email: string,
    code: string,
    newPassword: string,
    confirmation: string,
  ): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();

    if (newPassword !== confirmation) {
      throw new BadRequestException('Passwords do not match');
    }

    const codeKey = this.codeKey(normalizedEmail);
    const attemptsKey = this.attemptsKey(normalizedEmail);

    const submittedHash = this.hashCode(code);

    const verificationResult = Number(
      await this.redis.eval(
        VERIFY_CODE_SCRIPT,
        2,
        codeKey,
        attemptsKey,
        submittedHash,
        CODE_TTL_SECONDS,
        MAX_ATTEMPTS,
      ),
    );

    if (verificationResult !== 1) {
      throw new BadRequestException(INVALID_CODE_MESSAGE);
    }

    const user = await this.prisma.appUser.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || user.status !== 'VERIFIED') {
      throw new BadRequestException(INVALID_CODE_MESSAGE);
    }

    const passwordHash = await this.passwordService.hash(newPassword);

    // Update password and invalidate all existing sessions.
    await this.prisma.$transaction(async (transaction) => {
      await transaction.appUser.update({
        where: { id: user.id },
        data: { passwordHash },
      });

      await transaction.session.deleteMany({
        where: { userId: user.id },
      });
    });

    // Send password reset confirmation email.
    const content = renderEmail({
      title: 'Your password has been changed',
      content: [
        'Your iydeed account password has been successfully reset.',
        'All existing sessions have been signed out for your security.',
        'If you did not make this change, please contact our support team immediately.',
      ],
    });

    await this.emailService.send({
      to: normalizedEmail,
      subject: 'Your iydeed password was changed',
      ...content,
    });

    return {
      message: 'Password reset successful. Please sign in again.',
    };
  }

  private hashCode(code: string): string {
    return createHash('sha256').update(code).digest('hex');
  }

  private codeKey(email: string): string {
    return `password-reset:${email}`;
  }

  private attemptsKey(email: string): string {
    return `password-reset-attempts:${email}`;
  }

  private cooldownKey(email: string): string {
    return `password-reset-cooldown:${email}`;
  }

  private resendsKey(email: string): string {
    return `password-reset-resends:${email}`;
  }
}
