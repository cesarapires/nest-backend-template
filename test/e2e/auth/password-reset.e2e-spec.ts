import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '@/app.module.js';
import { PasswordReset } from '@/auth/entities/password-reset.entity.js';
import { HttpConfig } from '@/config/http.config.js';
import { DatabaseSeeder } from '@/database/seed/database-seeder.js';
import { DevelopmentUsers } from '@/database/seed/development-users.js';
import { EmailSender } from '@/email/email-sender.js';
import { DatabaseCleaner } from '../../support/database-cleaner.js';
import { InMemoryEmailSender } from '../../support/in-memory-email-sender.js';

describe('Esqueci minha senha (e2e)', () => {
  let app: INestApplication<App>;

  let dataSource: DataSource;

  const emails = new InMemoryEmailSender();

  const NOVA_SENHA = 'outra-senha-forte-456';

  function pedir(email: string) {
    return request(app.getHttpServer()).post('/api/v1/auth/password-resets').send({ email });
  }

  function conferir(token: string) {
    return request(app.getHttpServer()).get(`/api/v1/auth/password-resets/${token}`);
  }

  function confirmar(token: string, password = NOVA_SENHA) {
    return request(app.getHttpServer()).post(`/api/v1/auth/password-resets/${token}/confirm`).send({ password });
  }

  function login(password: string) {
    return request(app.getHttpServer()).post('/api/v1/auth/login').send({ email: DevelopmentUsers.USER_EMAIL, password });
  }

  function tokenDoUltimoEmail(): string {
    const link = /\/nova-senha\?token=([\w-]+)/.exec(emails.sent.at(-1)?.text ?? '');

    if (!link) {
      throw new Error('nenhum link de nova senha foi enviado');
    }

    return link[1];
  }

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).overrideProvider(EmailSender).useValue(emails).compile();
    app = moduleFixture.createNestApplication();
    HttpConfig.apply(app);
    await app.init();
    dataSource = app.get(DataSource);
  });

  beforeEach(async () => {
    await DatabaseCleaner.truncateAll(dataSource);
    await DatabaseSeeder.run();
    emails.sent.length = 0;
  });

  afterAll(async () => {
    await app.close();
  });

  it('deve enviar o link para o e-mail da conta e dizer de quem é a conta', async () => {
    await pedir(DevelopmentUsers.USER_EMAIL.toUpperCase()).expect(204);

    expect(emails.sent).toHaveLength(1);
    expect(emails.sent[0]).toMatchObject({ to: DevelopmentUsers.USER_EMAIL, subject: 'Redefinição da sua senha' });
    expect(emails.sent[0].text).toContain('vale por 1 hora');
    expect(emails.sent[0].text).toContain(`senha da sua conta ${DevelopmentUsers.USER_EMAIL}`);
    expect(emails.sent[0].html).toContain('Não foi você?');

    const response = await conferir(tokenDoUltimoEmail()).expect(200);

    expect(response.body).toEqual({ email: DevelopmentUsers.USER_EMAIL });
  });

  it('deve responder 204 sem enviar nada para e-mail que não é de ninguém', async () => {
    await pedir('ninguem@exemplo.com').expect(204);

    expect(emails.sent).toEqual([]);
  });

  it('deve guardar só o hash do token', async () => {
    await pedir(DevelopmentUsers.USER_EMAIL).expect(204);

    const [passwordReset] = await dataSource.getRepository(PasswordReset).find();

    expect(passwordReset.tokenHash).toMatch(/^[0-9a-f]{64}$/);
    expect(passwordReset.tokenHash).not.toBe(tokenDoUltimoEmail());
  });

  it('deve trocar a senha, entrar e encerrar as sessões antigas', async () => {
    const antiga = await login(DevelopmentUsers.PASSWORD).expect(200);
    await pedir(DevelopmentUsers.USER_EMAIL).expect(204);

    const response = await confirmar(tokenDoUltimoEmail()).expect(200);

    expect(response.body).toMatchObject({ tokenType: 'Bearer' });
    await login(DevelopmentUsers.PASSWORD).expect(401);
    await login(NOVA_SENHA).expect(200);
    await request(app.getHttpServer()).post('/api/v1/auth/refresh').send({ refreshToken: antiga.body.refreshToken }).expect(401);
  });

  it('não deve aceitar o mesmo link duas vezes nem o link de um pedido anterior', async () => {
    await pedir(DevelopmentUsers.USER_EMAIL).expect(204);
    const primeiro = tokenDoUltimoEmail();
    await pedir(DevelopmentUsers.USER_EMAIL).expect(204);
    const segundo = tokenDoUltimoEmail();

    await confirmar(primeiro).expect(400);
    await confirmar(segundo).expect(200);

    const response = await confirmar(segundo).expect(400);

    expect(response.body.detail).toBe('Este link não vale mais. Peça um novo em "Esqueci minha senha".');
  });

  it('não deve aceitar link expirado', async () => {
    await pedir(DevelopmentUsers.USER_EMAIL).expect(204);
    await dataSource.getRepository(PasswordReset).updateAll({ expiresAt: new Date(Date.now() - 1000) });

    await conferir(tokenDoUltimoEmail()).expect(400);
    await confirmar(tokenDoUltimoEmail()).expect(400);
  });

  it('não deve aceitar link inventado', async () => {
    await conferir('link-inventado').expect(400);
  });

  it('deve recusar senha curta e manter o link válido', async () => {
    await pedir(DevelopmentUsers.USER_EMAIL).expect(204);

    await confirmar(tokenDoUltimoEmail(), 'abc123').expect(400);
    await conferir(tokenDoUltimoEmail()).expect(200);
  });
});
