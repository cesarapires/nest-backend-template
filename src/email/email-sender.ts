import type { EmailMessage } from './email-message.js';

export abstract class EmailSender {

  public abstract send(message: EmailMessage): Promise<void>;
}
