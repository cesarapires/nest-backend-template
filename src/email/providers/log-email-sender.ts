import { Logger } from '@nestjs/common';
import type { EmailMessage } from '@/email/email-message.js';
import { EmailSender } from '@/email/email-sender.js';

export class LogEmailSender extends EmailSender {

  private readonly logger = new Logger(LogEmailSender.name);

  public send(message: EmailMessage): Promise<void> {
    this.logger.log(`E-mail não enviado (EMAIL_PROVIDER=log) para ${message.to}: "${message.subject}"\n${message.text}`);

    return Promise.resolve();
  }
}
