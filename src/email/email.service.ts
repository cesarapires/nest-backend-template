import { Injectable } from '@nestjs/common';
import { EmailMessage } from './email-message.js';
import { EmailSender } from './email-sender.js';
import { EmailTemplateRenderer } from './templates/email-template-renderer.js';
import type { EmailTemplateName } from './templates/email-template-name.js';
import type { EmailTemplates } from './templates/email-templates.js';

@Injectable()
export class EmailService {

  constructor(
    private readonly emailSender: EmailSender,
    private readonly emailTemplateRenderer: EmailTemplateRenderer,
  ) {}

  public async send<T extends EmailTemplateName>(to: string, template: T, data: EmailTemplates[T]): Promise<void> {
    const rendered = this.emailTemplateRenderer.render(template, data);

    await this.emailSender.send(new EmailMessage(to, rendered.subject, rendered.html, rendered.text));
  }
}
