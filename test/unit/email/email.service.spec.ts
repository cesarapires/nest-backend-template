import { Test } from '@nestjs/testing';
import { EmailSender } from '@/email/email-sender.js';
import { EmailModule } from '@/email/email.module.js';
import { EmailService } from '@/email/email.service.js';
import { InMemoryEmailSender } from '../../support/in-memory-email-sender.js';

describe('EmailService', () => {
  async function servicoCom(sender: InMemoryEmailSender): Promise<EmailService> {
    const moduleRef = await Test.createTestingModule({ imports: [EmailModule] })
      .overrideProvider(EmailSender)
      .useValue(sender)
      .compile();

    return moduleRef.get(EmailService);
  }

  it('deve renderizar o template e entregar a mensagem ao provedor configurado', async () => {
    const sender = new InMemoryEmailSender();

    await (await servicoCom(sender)).send('ana@exemplo.com', 'connection-test', { sentAt: '2026-10-05T12:00:00Z' });

    expect(sender.sent).toHaveLength(1);
    expect(sender.sent[0]).toMatchObject({ to: 'ana@exemplo.com', subject: 'Teste de envio de e-mail' });
    expect(sender.sent[0].html).toContain('2026-10-05T12:00:00Z');
    expect(sender.sent[0].text).toContain('2026-10-05T12:00:00Z');
  });
});
