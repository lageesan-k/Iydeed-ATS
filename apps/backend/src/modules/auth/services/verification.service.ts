import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { RedisService } from '../../../database/redis.service';
import { EmailService } from '../../../shared/notifications/email/email.service';
import { renderEmail } from '../../../shared/notifications/email/render-email';

const CODE_TTL_SECONDS = 10 * 60;
const RESEND_COOLDOWN_SECONDS = 60;
const RESEND_WINDOW_SECONDS = 60 * 60;
const RESEND_LIMIT = 5;
const TOO_MANY_RESENDS_MESSAGE = 'Please wait before asking for a new code';

@Injectable()
export class VerificationService {
  constructor(
    private readonly redis: RedisService,
    private readonly emailService: EmailService,
  ) {}

  async sendInitialCode(email: string): Promise<void> {
    await this.issueCode(this.normalizeEmail(email));
  }

  async verifyCode(email: string, code: string): Promise<boolean> {
    const normalizedEmail = this.normalizeEmail(email);
    const codeKey = this.codeKey(normalizedEmail);
    const attemptsKey = this.attemptsKey(normalizedEmail);
    const savedHash = await this.redis.get(codeKey);

    if (!savedHash) return false;

    const submittedHash = this.hashCode(code);
    const isCorrect = timingSafeEqual(
      Buffer.from(savedHash, 'hex'),
      Buffer.from(submittedHash, 'hex'),
    );

    if (isCorrect) {
      await this.redis.del(codeKey, attemptsKey);
      return true;
    }

    const attempts = await this.redis.incr(attemptsKey);
    if (attempts === 1) {
      await this.redis.expire(attemptsKey, CODE_TTL_SECONDS);
    }

    if (attempts >= 5) {
      await this.redis.del(codeKey, attemptsKey);
    }

    return false;
  }

  async resendCode(email: string): Promise<void> {
    const normalizedEmail = this.normalizeEmail(email);
    const cooldownKey = this.cooldownKey(normalizedEmail);
    const resendsKey = this.resendsKey(normalizedEmail);

    const cooldownSet = await this.redis.set(cooldownKey, '1', 'EX', RESEND_COOLDOWN_SECONDS, 'NX');

    if (cooldownSet !== 'OK') {
      throw this.tooManyResends();
    }

    const resendCount = await this.redis.incr(resendsKey);
    if (resendCount === 1) {
      await this.redis.expire(resendsKey, RESEND_WINDOW_SECONDS);
    }

    if (resendCount > RESEND_LIMIT) {
      await this.redis.del(cooldownKey);
      throw this.tooManyResends();
    }

    try {
      await this.issueCode(normalizedEmail, true);
    } catch (error) {
      await this.redis.del(cooldownKey);
      await this.redis.decr(resendsKey);
      throw error;
    }
  }

  private async issueCode(email: string, cooldownReserved = false): Promise<void> {
    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const codeKey = this.codeKey(email);
    const attemptsKey = this.attemptsKey(email);

    const pipeline = this.redis
      .multi()
      .set(codeKey, this.hashCode(code), 'EX', CODE_TTL_SECONDS)
      .del(attemptsKey);

    if (!cooldownReserved) {
      pipeline.set(this.cooldownKey(email), '1', 'EX', RESEND_COOLDOWN_SECONDS);
    }

    await pipeline.exec();

    const content = renderEmail({
      title: 'Verify your email',
      content: [
        'Use this code to finish creating your iydeed account:',
        { code },
        'This code expires in 10 minutes.',
        'If you did not create an iydeed account, you can ignore this email.',
      ],
    });

    try {
      await this.emailService.send({
        to: email,
        subject: 'Your iydeed verification code',
        ...content,
      });
    } catch (error) {
      await this.redis.del(codeKey, attemptsKey, this.cooldownKey(email));
      throw error;
    }
  }

  private tooManyResends(): HttpException {
    return new HttpException(TOO_MANY_RESENDS_MESSAGE, HttpStatus.TOO_MANY_REQUESTS);
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private hashCode(code: string): string {
    return createHash('sha256').update(code).digest('hex');
  }

  private codeKey(email: string): string {
    return `verify:${email}`;
  }

  private attemptsKey(email: string): string {
    return `verify-attempts:${email}`;
  }

  private cooldownKey(email: string): string {
    return `verify-cooldown:${email}`;
  }

  private resendsKey(email: string): string {
    return `verify-resends:${email}`;
  }
}
