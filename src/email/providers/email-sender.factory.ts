import { Resend } from 'resend';
import { EmailConfig } from '@/email/email.config.js';
import { EmailProvider } from '@/email/enums/email-provider.enum.js';
import type { EmailSender } from '@/email/email-sender.js';
import { LogEmailSender } from './log-email-sender.js';
import { RedirectingEmailSender } from './redirecting-email-sender.js';
import { ResendEmailSender } from './resend-email-sender.js';

export class EmailSenderFactory {

  public static create(): EmailSender {
    const emailSender = EmailSenderFactory.createProvider();

    return EmailConfig.OVERRIDE_TO ? new RedirectingEmailSender(emailSender, EmailConfig.OVERRIDE_TO) : emailSender;
  }

  private static createProvider(): EmailSender {
    if (EmailConfig.PROVIDER === EmailProvider.RESEND) {
      return new ResendEmailSender(new Resend(EmailConfig.RESEND_API_KEY), EmailConfig.FROM);
    }

    return new LogEmailSender();
  }
}
