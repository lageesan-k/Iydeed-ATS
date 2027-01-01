import { Module } from '@nestjs/common';

import { NotificationsModule } from '../../shared/notifications/notifications.module';

import { AuthController } from './auth.controller';
import { AuthService } from './services/auth.service';
import { PasswordService } from './services/password.service';
import { SessionService } from './services/session.service';
import { UnverifiedAccountCleanupService } from './services/unverified-account-cleanup.service';
import { VerificationService } from './services/verification.service';
import { AuthGuard } from './guards/auth.guard';
import { PasswordResetService } from './services/password-reset.service';

@Module({
  imports: [NotificationsModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    PasswordService,
    SessionService,
    AuthGuard,
    PasswordResetService,
    UnverifiedAccountCleanupService,
    VerificationService,
  ],
  exports: [PasswordService],
})
export class AuthModule {}
