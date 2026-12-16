import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './services/auth.service';
import { PasswordService } from './services/password.service';
import { UnverifiedAccountCleanupService } from './services/unverified-account-cleanup.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService, PasswordService, UnverifiedAccountCleanupService],
  exports: [PasswordService],
})
export class AuthModule {}
