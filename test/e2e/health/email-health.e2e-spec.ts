import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '@/app.module.js';
import { HttpConfig } from '@/config/http.config.js';
import { DatabaseSeeder } from '@/database/seed/database-seeder.js';
import { DevelopmentUsers } from '@/database/seed/development-users.js';
import { EmailDeliveryError } from '@/email/errors/email-delivery.error.js';
import { EmailSender } from '@/email/email-sender.js';
import { DatabaseCleaner } from '../../support/database-cleaner.js';
import { InMemoryEmailSender } from '../../support/in-memory-email-sender.js';

describe('POST /api/v1/health/email (e2e)', () => {
  let app: INestApplication<App>;

  let dataSource: DataSource;

  const emailSender = new InMemoryEmailSender();

  async function tokenDe(email: string): Promise<string> {
    const response = await request(app.getHttpServer()).post('/api/v1/auth/login').send({ email, password: DevelopmentUsers.PASSWORD }).expect(200);
    return response.body.accessToken;
  }

  function verificar(token?: string) {
    const chamada = request(app.getHttpServer()).post('/api/v1/health/email');
    return token ? chamada.set('Authorization', `Bearer ${token}`) : chamada;
  }

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(EmailSender)
      .useValue(emailSender)
      .compile();

    app = moduleFixture.createNestApplication();
    HttpConfig.apply(app);
    await app.init();
    dataSource = app.get(DataSource);
  });

  beforeEach(async () => {
    emailSender.sent.length = 0;
    vi.restoreAllMocks();
    await DatabaseCleaner.truncateAll(dataSource);
    await DatabaseSeeder.run();
  });

  afterAll(async () => {
    await app.close();
  });

  it('deve enviar o e-mail de teste para o usuário logado', async () => {
    const response = await verificar(await tokenDe(DevelopmentUsers.USER_EMAIL)).expect(200);

    expect(response.body).toEqual({ sentTo: DevelopmentUsers.USER_EMAIL, deliveredTo: DevelopmentUsers.USER_EMAIL, provider: 'log' });
    expect(emailSender.sent).toHaveLength(1);
    expect(emailSender.sent[0]).toMatchObject({ to: DevelopmentUsers.USER_EMAIL, subject: 'Teste de envio de e-mail' });
  });

  it('deve exigir login', async () => {
    await verificar().expect(401);

    expect(emailSender.sent).toHaveLength(0);
  });

  it('não deve aceitar outro destinatário enviado no corpo', async () => {
    await verificar(await tokenDe(DevelopmentUsers.USER_EMAIL)).send({ to: 'outra.pessoa@exemplo.com' }).expect(200);

    expect(emailSender.sent.map((message) => message.to)).toEqual([DevelopmentUsers.USER_EMAIL]);
  });

  it('deve responder 502 quando o provedor de e-mail falhar, sem expor o motivo', async () => {
    vi.spyOn(emailSender, 'send').mockRejectedValue(new EmailDeliveryError('Resend', 'API key is invalid'));

    const response = await verificar(await tokenDe(DevelopmentUsers.USER_EMAIL)).expect(502);

    expect(response.body).toMatchObject({ status: 502, title: 'Bad Gateway', detail: 'Não foi possível enviar o e-mail' });
    expect(JSON.stringify(response.body)).not.toContain('API key');
  });
});
