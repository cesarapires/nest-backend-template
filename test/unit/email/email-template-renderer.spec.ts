import { EmailConfig } from '@/email/email.config.js';
import { EmailTemplateRenderer } from '@/email/templates/email-template-renderer.js';
import type { EmailTemplates } from '@/email/templates/email-templates.js';

describe('EmailTemplateRenderer', () => {
  const renderer = new EmailTemplateRenderer();

  it('deve montar assunto, HTML com o layout e texto a partir dos dados', () => {
    const email = renderer.render('connection-test', { sentAt: '2026-10-05T12:00:00Z' });

    expect(email.subject).toBe('Teste de envio de e-mail');
    expect(email.html).toContain('<title>Teste de envio de e-mail</title>');
    expect(email.html).toContain('Enviado em 2026-10-05T12:00:00Z.');
    expect(email.text).toContain('Enviado em 2026-10-05T12:00:00Z.');
  });

  it('deve colocar a prévia do e-mail escondida no começo do HTML', () => {
    const email = renderer.render('connection-test', { sentAt: '2026-10-05T12:00:00Z' });

    expect(email.html).toContain('Mensagem de teste do envio de e-mails.</div>');
    expect(email.html.indexOf('Mensagem de teste')).toBeLessThan(email.html.indexOf('E-mail de teste'));
  });

  it('deve escapar o HTML vindo dos dados', () => {
    const email = renderer.render('connection-test', { sentAt: '<script>alert(1)</script>' });

    expect(email.html).not.toContain('<script>');
    expect(email.html).toContain('&lt;script&gt;');
  });

  it('deve falhar quando faltar um dado usado pelo template', () => {
    expect(() => renderer.render('connection-test', {} as EmailTemplates['connection-test'])).toThrow(/sentAt/);
  });

  it('deve falhar com mensagem clara para template inexistente', () => {
    expect(() => renderer.render('nao-existe' as 'connection-test', { sentAt: 'agora' })).toThrow('Template de e-mail não encontrado: nao-existe/subject.hbs');
  });

  it('deve mostrar o nome da marca configurado no cabeçalho do layout', () => {
    const email = renderer.render('connection-test', { sentAt: '2026-10-05T12:00:00Z' });

    expect(email.html).toContain(`>${EmailConfig.BRAND_NAME}</td>`);
  });
});
