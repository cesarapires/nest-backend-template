import type { Resend } from 'resend';
import { EmailDeliveryError } from '@/email/errors/email-delivery.error.js';
import { EmailMessage } from '@/email/email-message.js';
import { ResendEmailSender } from '@/email/providers/resend-email-sender.js';

describe('ResendEmailSender', () => {
  const mensagem = new EmailMessage('ana@exemplo.com', 'Assunto', '<p>Olá</p>', 'Olá');

  function resendFalso(resposta: unknown) {
    const send = vi.fn().mockResolvedValue(resposta);
    return { client: { emails: { send } } as unknown as Pick<Resend, 'emails'>, send };
  }

  it('deve enviar com o remetente configurado e os dados da mensagem', async () => {
    const { client, send } = resendFalso({ data: { id: 'email-1' }, error: null });

    await new ResendEmailSender(client, 'App <nao-responda@exemplo.com>').send(mensagem);

    expect(send).toHaveBeenCalledWith({ from: 'App <nao-responda@exemplo.com>', to: 'ana@exemplo.com', subject: 'Assunto', html: '<p>Olá</p>', text: 'Olá' });
  });

  it('deve transformar o erro devolvido pelo Resend em EmailDeliveryError', async () => {
    const { client } = resendFalso({ data: null, error: { message: 'API key is invalid', statusCode: 401, name: 'validation_error' } });

    const envio = new ResendEmailSender(client, 'remetente@exemplo.com').send(mensagem);

    await expect(envio).rejects.toThrow(EmailDeliveryError);
    await expect(envio).rejects.toThrow('Falha ao enviar e-mail pelo provedor Resend: API key is invalid');
  });
});
