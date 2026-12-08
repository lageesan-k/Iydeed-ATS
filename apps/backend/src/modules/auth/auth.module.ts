import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JobseekerAuthController } from './jobseeker-auth.controller';

@Module({
  providers: [AuthService],
  controllers: [JobseekerAuthController],
})
export class AuthModule {}
