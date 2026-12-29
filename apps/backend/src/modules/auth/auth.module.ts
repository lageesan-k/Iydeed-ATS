import { Module } from '@nestjs/common';
import { NotificationsModule } from '../../shared/notifications/notifications.module';
import { AuthController } from './auth.controller';
import { AuthService } from './services/auth.service';
import { PasswordService } from './services/password.service';
import { UnverifiedAccountCleanupService } from './services/unverified-account-cleanup.service';
import { VerificationService } from './services/verification.service';

@Module({
  imports: [NotificationsModule],
  controllers: [AuthController],
  providers: [AuthService, PasswordService, UnverifiedAccountCleanupService, VerificationService],
  exports: [PasswordService],
})
export class AuthModule {}
