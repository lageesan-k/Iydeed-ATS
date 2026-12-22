import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { EMAIL_QUEUE, EmailService } from './email/email.service';
import { EmailWorker } from './email/email.worker';

@Module({
  imports: [BullModule.registerQueue({ name: EMAIL_QUEUE })],
  providers: [EmailService, EmailWorker],
  exports: [EmailService],
})
export class NotificationsModule {}
