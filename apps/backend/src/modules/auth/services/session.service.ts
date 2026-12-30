
import { Injectable } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../../../database/prisma.service';

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  async createSession(userId: string): Promise<{
    token: string;
    expiresAt: Date;
  }> {
    const token = randomBytes(32).toString('hex');

    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

    await this.prisma.session.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
      },
    });

    return { token, expiresAt };
  }

  async validateSession(token: string) {
    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!session || session.expiresAt <= new Date()) {
      if (session) {
        await this.prisma.session.deleteMany({
          where: { id: session.id },
        });
      }

      return null;
    }

    if (session.user.status !== 'VERIFIED') {
      await this.prisma.session.deleteMany({
        where: { id: session.id },
      });

      return null;
    }

    // Extend the session expiry after successful validation.
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

    const updatedSession = await this.prisma.session.update({
      where: { id: session.id },
      data: { expiresAt },
      include: { user: true },
    });

    return updatedSession;
  }

  async deleteSession(token: string): Promise<void> {
    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    await this.prisma.session.deleteMany({
      where: { tokenHash },
    });
  }

  async deleteAllUserSessions(userId: string): Promise<void> {
  await this.prisma.session.deleteMany({
    where: {
      userId,
    },
  });
}
}
