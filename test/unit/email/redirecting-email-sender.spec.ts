import { EmailMessage } from '@/email/email-message.js';
import { RedirectingEmailSender } from '@/email/providers/redirecting-email-sender.js';
import { InMemoryEmailSender } from '../../support/in-memory-email-sender.js';

describe('RedirectingEmailSender', () => {
  it('deve entregar no endereço de redirecionamento, indicando o destinatário original no assunto', async () => {
    const provedor = new InMemoryEmailSender();

    await new RedirectingEmailSender(provedor, 'dev@exemplo.com').send(new EmailMessage('ana@exemplo.com', 'Assunto', '<p>Olá</p>', 'Olá'));

    expect(provedor.sent).toEqual([new EmailMessage('dev@exemplo.com', '[para: ana@exemplo.com] Assunto', '<p>Olá</p>', 'Olá')]);
  });
});
