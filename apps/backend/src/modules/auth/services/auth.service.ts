import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { SignupDto } from '../dto/signup.dto';
import { SignupResponse } from '../dto/signup.response';
import { PasswordService } from './password.service';

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Error &&
    error.name === 'PrismaClientKnownRequestError' &&
    'code' in error &&
    error.code === 'P2002'
  );
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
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
      return { email, status: 'NOT_VERIFIED' };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException('This email is already registered');
      }
      throw error;
    }
  }
}
