import { EmailMessage } from '@/email/email-message.js';
import { EmailSender } from '@/email/email-sender.js';

export class RedirectingEmailSender extends EmailSender {

  constructor(
    private readonly emailSender: EmailSender,
    private readonly redirectTo: string,
  ) {
    super();
  }

  public send(message: EmailMessage): Promise<void> {
    return this.emailSender.send(new EmailMessage(this.redirectTo, `[para: ${message.to}] ${message.subject}`, message.html, message.text));
  }
}
