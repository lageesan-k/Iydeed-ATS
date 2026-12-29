import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { SignupDto } from '../dto/signup.dto';
import { SignupResponse } from '../dto/signup.response';
import { PasswordService } from './password.service';
import { VerificationService } from './verification.service';

const RESEND_RESPONSE = 'If this email is waiting for verification, a new code has been sent';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly verificationService: VerificationService,
  ) {}

  async signup(dto: SignupDto): Promise<SignupResponse> {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException({
        message: 'Passwords do not match',
        fieldErrors: { confirmPassword: 'Passwords do not match' },
      });
    }

    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.appUser.findUnique({ where: { email } });

    if (existing && existing.status !== 'NOT_VERIFIED') {
      throw new ConflictException('This email is already registered');
    }

    const passwordHash = await this.passwordService.hash(dto.password);
    const termsAcceptedAt = new Date();

    if (existing) {
      await this.prisma.appUser.update({
        where: { id: existing.id },
        data: { passwordHash, termsAcceptedAt, accountType: 'JOB_SEEKER' },
      });

      await this.verificationService.sendInitialCode(email);
      return { email, status: 'NOT_VERIFIED' };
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
      return { email, status: 'NOT_VERIFIED' };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException('This email is already registered');
      }
      throw error;
    }
  }

  async verifyEmail(email: string, code: string): Promise<{ email: string; status: 'VERIFIED' }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.appUser.findUnique({ where: { email: normalizedEmail } });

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

    return { email: normalizedEmail, status: 'VERIFIED' };
  }

  async resendCode(email: string): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.appUser.findUnique({ where: { email: normalizedEmail } });

    if (user?.status === 'NOT_VERIFIED') {
      await this.verificationService.resendCode(normalizedEmail);
    }

    return { message: RESEND_RESPONSE };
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
