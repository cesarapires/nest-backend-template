import { Logger } from '@nestjs/common';
import { EmailMessage } from '@/email/email-message.js';
import { LogEmailSender } from '@/email/providers/log-email-sender.js';

describe('LogEmailSender', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('deve registrar destinatário, assunto e texto no log, sem enviar', async () => {
    const log = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);

    await new LogEmailSender().send(new EmailMessage('ana@exemplo.com', 'Assunto', '<p>Olá</p>', 'Olá, Ana'));

    expect(log).toHaveBeenCalledWith('E-mail não enviado (EMAIL_PROVIDER=log) para ana@exemplo.com: "Assunto"\nOlá, Ana');
  });
});
