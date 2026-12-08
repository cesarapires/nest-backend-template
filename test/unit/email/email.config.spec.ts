describe('EmailConfig', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  async function carregarCom(env: Record<string, string | undefined>) {
    for (const [chave, valor] of Object.entries(env)) {
      vi.stubEnv(chave, valor);
    }

    vi.resetModules();
    return import('@/email/email.config.js');
  }

  it('deve usar o provedor de log quando nada é configurado', async () => {
    const { EmailConfig } = await carregarCom({ EMAIL_PROVIDER: undefined, RESEND_API_KEY: undefined });

    expect(EmailConfig.PROVIDER).toBe('log');
  });

  it('deve exigir a chave do Resend quando ele é o provedor', async () => {
    await expect(carregarCom({ EMAIL_PROVIDER: 'resend', RESEND_API_KEY: undefined })).rejects.toThrow('Variável de ambiente RESEND_API_KEY não definida');
  });

  it('deve aceitar o Resend com a chave configurada', async () => {
    const { EmailConfig } = await carregarCom({ EMAIL_PROVIDER: 'resend', RESEND_API_KEY: 're_teste' });

    expect(EmailConfig.PROVIDER).toBe('resend');
    expect(EmailConfig.RESEND_API_KEY).toBe('re_teste');
  });

  it('deve recusar provedor desconhecido', async () => {
    await expect(carregarCom({ EMAIL_PROVIDER: 'sendgrid' })).rejects.toThrow('EMAIL_PROVIDER deve ser um destes valores: resend, log');
  });

  it('deve deixar o redirecionamento desligado quando nada é configurado', async () => {
    const { EmailConfig } = await carregarCom({ EMAIL_OVERRIDE_TO: undefined });

    expect(EmailConfig.OVERRIDE_TO).toBeNull();
  });

  it.each(['development', 'homolog'])('deve aceitar o redirecionamento em %s', async (ambiente) => {
    const { EmailConfig } = await carregarCom({ EMAIL_OVERRIDE_TO: 'dev@exemplo.com', APP_ENV: ambiente });

    expect(EmailConfig.OVERRIDE_TO).toBe('dev@exemplo.com');
  });

  it('deve impedir a aplicação de subir com redirecionamento em produção', async () => {
    await expect(carregarCom({ EMAIL_OVERRIDE_TO: 'dev@exemplo.com', APP_ENV: 'production' })).rejects.toThrow('EMAIL_OVERRIDE_TO não pode ser usado em produção');
  });
});
