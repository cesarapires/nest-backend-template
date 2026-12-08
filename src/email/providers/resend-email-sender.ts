import type { Resend } from 'resend';
import { EmailDeliveryError } from '@/email/errors/email-delivery.error.js';
import type { EmailMessage } from '@/email/email-message.js';
import { EmailSender } from '@/email/email-sender.js';

export class ResendEmailSender extends EmailSender {

  private static readonly PROVIDER = 'Resend';

  constructor(
    private readonly resend: Pick<Resend, 'emails'>,
    private readonly from: string,
  ) {
    super();
  }

  public async send(message: EmailMessage): Promise<void> {
    const { error } = await this.resend.emails.send({ from: this.from, to: message.to, subject: message.subject, html: message.html, text: message.text });

    if (error) {
      throw new EmailDeliveryError(ResendEmailSender.PROVIDER, error.message);
    }
  }
}
