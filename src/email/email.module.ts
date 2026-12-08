import { Module } from '@nestjs/common';
import { EmailSender } from './email-sender.js';
import { EmailService } from './email.service.js';
import { EmailSenderFactory } from './providers/email-sender.factory.js';
import { EmailTemplateRenderer } from './templates/email-template-renderer.js';

@Module({
  providers: [EmailService, EmailTemplateRenderer, { provide: EmailSender, useFactory: () => EmailSenderFactory.create() }],
  exports: [EmailService],
})
export class EmailModule {}
