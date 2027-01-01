
import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'crypto';

import { EnvironmentVariables } from '../../../config/env.validation';
import { PrismaService } from '../../../database/prisma.service';
import { RedisService } from '../../../database/redis.service';

import { SignupDto } from '../dto/signup.dto';
import { SignupResponse } from '../dto/signup.response';
import { SigninDto } from '../dto/signin.dto';
import { SigninResponse } from '../dto/signin.response';

import { canAccessWebsite, WebsiteType } from '../access/account-permissions';

import { PasswordService } from './password.service';
import { VerificationService } from './verification.service';
import { SessionService } from './session.service';

const RESEND_RESPONSE = 'If this email is waiting for verification, a new code has been sent';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly verificationService: VerificationService,
    private readonly redis: RedisService,
    private readonly sessionService: SessionService,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  // Return the correct website based on the user's account type.
  private getCorrectWebsite(accountType: string): { name: string; url: string } {
    switch (accountType) {
      case 'JOB_SEEKER':
        return {
          name: 'Job Seeker',
          url: this.config.get('JOBSEEKER_APP_URL', { infer: true }),
        };

      case 'ORGANIZATION_ADMIN':
      case 'ORGANIZATION_MEMBER':
        return {
          name: 'Organization',
          url: this.config.get('ORGANIZATION_APP_URL', { infer: true }),
        };

      case 'PLATFORM_ADMIN':
        return {
          name: 'Platform Admin',
          url: this.config.get('PLATFORM_ADMIN_APP_URL', { infer: true }),
        };

      default:
        throw new BadRequestException('Invalid account type');
    }
  }

  // Generate private Redis keys using the user's email.
  private getSignInKeys(email: string) {
    const emailHash = createHash('sha256').update(email).digest('hex');

    return {
      attemptsKey: `signin:attempts:${emailHash}`,
      lockedKey: `signin:locked:${emailHash}`,
    };
  }

  // Register a failed sign-in attempt.
  private async registerFailedSignInAttempt(email: string): Promise<number> {
    const { attemptsKey, lockedKey } = this.getSignInKeys(email);

    const result = await this.redis.eval(
      `
        local attempts = redis.call('INCR', KEYS[1])

        if attempts == 1 then
          redis.call('EXPIRE', KEYS[1], 900)
        end

        if attempts == 5 then
          redis.call('SET', KEYS[2], '1', 'EX', 900)
        end

        return attempts
      `,
      2,
      attemptsKey,
      lockedKey,
    );

    return Number(result);
  }

  // Check whether the account is temporarily locked.
  private async isSignInLocked(email: string): Promise<boolean> {
    const { lockedKey } = this.getSignInKeys(email);
    const result = await this.redis.exists(lockedKey);

    return result === 1;
  }

  // Reset failed attempts after successful sign-in.
  private async resetFailedSignInAttempts(email: string): Promise<void> {
    const { attemptsKey, lockedKey } = this.getSignInKeys(email);
    await this.redis.del(attemptsKey, lockedKey);
  }

  // Sign in - US-029.
  async signin(dto: SigninDto): Promise<SigninResponse> {
    const email = dto.email.trim().toLowerCase();

    const isLocked = await this.isSignInLocked(email);

    if (isLocked) {
      throw new BadRequestException('Too many failed attempts. Please try again after 15 minutes.');
    }

    const user = await this.prisma.appUser.findUnique({
      where: { email },
    });

    const isPasswordValid = user
      ? await this.passwordService.verify(dto.password, user.passwordHash)
      : false;

    if (!user || !isPasswordValid) {
      const attempts = await this.registerFailedSignInAttempt(email);

      if (attempts >= 5) {
        throw new BadRequestException(
          'Too many failed attempts. Please try again after 15 minutes.',
        );
      }

      throw new BadRequestException('Invalid email or password');
    }

    if (user.status === 'NOT_VERIFIED') {
      throw new BadRequestException('Verify your email first');
    }

    if (user.status === 'DEACTIVATED') {
      throw new BadRequestException('Your account has been deactivated');
    }

    if (!canAccessWebsite(dto.website as WebsiteType, user.accountType)) {
      const correctWebsite = this.getCorrectWebsite(user.accountType);

      throw new BadRequestException(
        `This account belongs to the ${correctWebsite.name} website. Please sign in here: ${correctWebsite.url}`,
      );
    }

    await this.resetFailedSignInAttempts(email);

    const session = await this.sessionService.createSession(user.id);

    return {
      email: user.email,
      accountType: user.accountType,
      message: 'Sign in successful',
      token: session.token,
      expiresAt: session.expiresAt,
    };
  }

  // Signup - US-027.
  async signup(dto: SignupDto): Promise<SignupResponse> {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException({
        message: 'Passwords do not match',
        fieldErrors: {
          confirmPassword: 'Passwords do not match',
        },
      });
    }

    const email = dto.email.trim().toLowerCase();

    const existing = await this.prisma.appUser.findUnique({
      where: { email },
    });

    if (existing && existing.status !== 'NOT_VERIFIED') {
      throw new ConflictException('This email is already registered');
    }

    const passwordHash = await this.passwordService.hash(dto.password);
    const termsAcceptedAt = new Date();

    if (existing) {
      await this.prisma.appUser.update({
        where: { id: existing.id },
        data: {
          passwordHash,
          termsAcceptedAt,
          accountType: 'JOB_SEEKER',
        },
      });

      await this.verificationService.sendInitialCode(email);

      return {
        email,
        status: 'NOT_VERIFIED',
      };
    }

    try {
      await this.prisma.appUser.create({
        data: {
          email,
          passwordHash,
          accountType: 'JOB_SEEKER',
          status: 'NOT_VERIFIED',
          termsAcceptedAt,
        },
      });

      await this.verificationService.sendInitialCode(email);

      return {
        email,
        status: 'NOT_VERIFIED',
      };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException('This email is already registered');
      }

      throw error;
    }
  }

  // Email verification - US-028.
  async verifyEmail(email: string, code: string): Promise<{ email: string; status: 'VERIFIED' }> {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await this.prisma.appUser.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      throw new BadRequestException('The code is incorrect or has expired');
    }

    if (user.status === 'VERIFIED') {
      throw new ConflictException('This email is already verified');
    }

    if (user.status !== 'NOT_VERIFIED') {
      throw new BadRequestException('The code is incorrect or has expired');
    }

    const isValid = await this.verificationService.verifyCode(normalizedEmail, code);

    if (!isValid) {
      throw new BadRequestException('The code is incorrect or has expired');
    }

    await this.prisma.appUser.update({
      where: { id: user.id },
      data: { status: 'VERIFIED' },
    });

    return {
      email: normalizedEmail,
      status: 'VERIFIED',
    };
  }

  // Resend verification code - US-028.
  async resendCode(email: string): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await this.prisma.appUser.findUnique({
      where: { email: normalizedEmail },
    });

    if (user?.status === 'NOT_VERIFIED') {
      await this.verificationService.resendCode(normalizedEmail);
    }

    return { message: RESEND_RESPONSE };
  }

  // Change password - US-031.
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    newPasswordConfirmation: string,
  ): Promise<{ message: string }> {
    if (newPassword !== newPasswordConfirmation) {
      throw new BadRequestException('Passwords do not match');
    }

    if (currentPassword === newPassword) {
      throw new BadRequestException('New password must be different from current password');
    }

    const user = await this.prisma.appUser.findUnique({
      where: { id: userId },
    });

    if (!user || user.status !== 'VERIFIED') {
      throw new BadRequestException('Unable to change password');
    }

    const isCurrentPasswordValid = await this.passwordService.verify(
      currentPassword,
      user.passwordHash,
    );

    if (!isCurrentPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const newPasswordHash = await this.passwordService.hash(newPassword);

    await this.prisma.$transaction(async (transaction) => {
      await transaction.appUser.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash },
      });

      // Invalidate sessions on ALL devices.
      await transaction.session.deleteMany({
        where: { userId },
      });
    });

    return {
      message: 'Password changed successfully. Please sign in again.',
    };
  }
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Error &&
    error.name === 'PrismaClientKnownRequestError' &&
    'code' in error &&
    error.code === 'P2002'
  );
}
