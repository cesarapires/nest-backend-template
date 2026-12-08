import type { EmailMessage } from '@/email/email-message.js';
import { EmailSender } from '@/email/email-sender.js';

export class InMemoryEmailSender extends EmailSender {

  public readonly sent: EmailMessage[] = [];

  public send(message: EmailMessage): Promise<void> {
    this.sent.push(message);

    return Promise.resolve();
  }
}
