import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { createTransport, type Transporter } from 'nodemailer';
import { EnvironmentVariables } from '../../../config/env.validation';

export const EMAIL_QUEUE = 'email';

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  fromName?: string;
};

@Injectable()
export class EmailService implements OnModuleDestroy {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter: Transporter;
  private readonly fromName: string;
  private readonly fromAddress: string;

  constructor(
    config: ConfigService<EnvironmentVariables, true>,
    @InjectQueue(EMAIL_QUEUE) private readonly emailQueue: Queue<EmailMessage>,
  ) {
    const port = config.get('SMTP_PORT', { infer: true });
    const user = config.get('SMTP_USER', { infer: true });
    this.transporter = createTransport({
      host: config.get('SMTP_HOST', { infer: true }),
      port,
      secure: port === 465,
      auth: user ? { user, pass: config.get('SMTP_PASSWORD', { infer: true }) ?? '' } : undefined,
    });

    // MAIL_FROM looks like: iydeed ATS <no-reply@iydeed.local>
    const mailFrom = config.get('MAIL_FROM', { infer: true }).trim();
    const match = /^(.*)<(.+)>$/.exec(mailFrom);
    this.fromName = match ? match[1].trim().replace(/^"|"$/g, '') : '';
    this.fromAddress = match ? match[2].trim() : mailFrom;
  }

  async send({ fromName, ...message }: EmailMessage): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: {
          name: fromName ? `${fromName} via iydeed` : this.fromName,
          address: this.fromAddress,
        },
        ...message,
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.error(`Email "${message.subject}" could not be sent: ${reason}`);
      throw error;
    }
  }

  async queue(message: EmailMessage): Promise<void> {
    await this.emailQueue.add('send', message, {
      attempts: 300,
      backoff: { type: 'fixed', delay: 5 * 60_000 },
      removeOnComplete: true,
      removeOnFail: 1000,
    });
  }

  onModuleDestroy(): void {
    this.transporter.close();
  }
}
