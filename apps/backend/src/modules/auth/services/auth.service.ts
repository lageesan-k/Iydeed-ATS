import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { SignupDto } from '../dto/signup.dto';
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

  async signup(dto: SignupDto) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const email = dto.email.trim().toLowerCase();
    const fullName = dto.fullName.trim();

    const existing = await this.prisma.appUser.findUnique({
      where: { email },
    });

    if (existing && (existing.status !== 'NOT_VERIFIED' || existing.accountType !== 'JOB_SEEKER')) {
      throw new ConflictException('This email is already registered');
    }

    const passwordHash = await this.passwordService.hash(dto.password);

    if (existing) {
      const updated = await this.prisma.appUser.update({
        where: { id: existing.id },
        data: { fullName, passwordHash },
      });

      return { email: updated.email, status: updated.status };
    }

    try {
      const created = await this.prisma.appUser.create({
        data: {
          fullName,
          email,
          passwordHash,
          accountType: 'JOB_SEEKER',
          status: 'NOT_VERIFIED',
        },
      });

      return { email: created.email, status: created.status };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException('This email is already registered');
      }

      throw error;
    }
  }
}
