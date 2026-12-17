import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job, UnrecoverableError } from 'bullmq';
import { EMAIL_QUEUE, EmailMessage, EmailService } from './email.service';

@Processor(EMAIL_QUEUE)
export class EmailWorker extends WorkerHost {
  private readonly logger = new Logger(EmailWorker.name);

  constructor(private readonly emailService: EmailService) {
    super();
  }

  async process(job: Job<EmailMessage>): Promise<void> {
    try {
      await this.emailService.send(job.data);
    } catch (error) {
      // The mail server refused this email for good (e.g. a bad address): retrying cannot help.
      if ((error as { permanent?: boolean }).permanent) {
        throw new UnrecoverableError((error as Error).message);
      }
      throw error;
    }
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<EmailMessage> | undefined, error: Error): void {
    const lastTry = job && job.attemptsMade >= (job.opts.attempts ?? 1);
    if (job && (lastTry || error instanceof UnrecoverableError)) {
      this.logger.error(
        `Email "${job.data.subject}" gave up after ${job.attemptsMade} tries: ${error.message}`,
      );
    }
  }
}
