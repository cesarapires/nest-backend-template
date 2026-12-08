import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '@/app.module.js';
import { HttpConfig } from '@/config/http.config.js';
import { DatabaseSeeder } from '@/database/seed/database-seeder.js';
import { DevelopmentUsers } from '@/database/seed/development-users.js';
import { DatabaseCleaner } from '../../support/database-cleaner.js';

describe('PUT /api/v1/auth/password (e2e)', () => {
  let app: INestApplication<App>;

  let dataSource: DataSource;

  const NOVA_SENHA = 'outra-senha-forte-456';

  function login(password: string, email = DevelopmentUsers.USER_EMAIL) {
    return request(app.getHttpServer()).post('/api/v1/auth/login').send({ email, password });
  }

  function refresh(refreshToken: string) {
    return request(app.getHttpServer()).post('/api/v1/auth/refresh').send({ refreshToken });
  }

  function trocar(corpo: object, token: string | null) {
    const chamada = request(app.getHttpServer()).put('/api/v1/auth/password').send(corpo);
    return token ? chamada.set('Authorization', `Bearer ${token}`) : chamada;
  }

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    HttpConfig.apply(app);
    await app.init();
    dataSource = app.get(DataSource);
  });

  beforeEach(async () => {
    await DatabaseCleaner.truncateAll(dataSource);
    await DatabaseSeeder.run();
  });

  afterAll(async () => {
    await app.close();
  });

  it('deve trocar a senha, encerrar as outras sessões e devolver uma sessão nova', async () => {
    const atual = (await login(DevelopmentUsers.PASSWORD).expect(200)).body;
    const outra = (await login(DevelopmentUsers.PASSWORD).expect(200)).body;

    const response = await trocar({ currentPassword: DevelopmentUsers.PASSWORD, newPassword: NOVA_SENHA }, atual.accessToken).expect(200);

    expect(response.body).toMatchObject({ tokenType: 'Bearer' });
    await refresh(outra.refreshToken).expect(401);
    await refresh(atual.refreshToken).expect(401);
    await refresh(response.body.refreshToken).expect(200);
    await login(DevelopmentUsers.PASSWORD).expect(401);
    await login(NOVA_SENHA).expect(200);
  });

  it('deve trocar só a senha de quem está logado', async () => {
    const { accessToken } = (await login(DevelopmentUsers.PASSWORD).expect(200)).body;

    await trocar({ currentPassword: DevelopmentUsers.PASSWORD, newPassword: NOVA_SENHA }, accessToken).expect(200);

    await login(DevelopmentUsers.PASSWORD, DevelopmentUsers.ADMIN_EMAIL).expect(200);
  });

  it('deve recusar a senha atual errada e manter a senha e as sessões', async () => {
    const atual = (await login(DevelopmentUsers.PASSWORD).expect(200)).body;

    const response = await trocar({ currentPassword: 'senha-errada-123', newPassword: NOVA_SENHA }, atual.accessToken).expect(400);

    expect(response.body.errors).toEqual([{ field: 'currentPassword', message: 'A senha atual não confere' }]);
    await refresh(atual.refreshToken).expect(200);
    await login(DevelopmentUsers.PASSWORD).expect(200);
  });

  it('deve recusar nova senha curta', async () => {
    const { accessToken } = (await login(DevelopmentUsers.PASSWORD).expect(200)).body;

    await trocar({ currentPassword: DevelopmentUsers.PASSWORD, newPassword: 'abc123' }, accessToken).expect(400);

    await login(DevelopmentUsers.PASSWORD).expect(200);
  });

  it('deve recusar sem a senha atual', async () => {
    const { accessToken } = (await login(DevelopmentUsers.PASSWORD).expect(200)).body;

    await trocar({ newPassword: NOVA_SENHA }, accessToken).expect(400);
  });

  it('deve responder 401 sem login', async () => {
    await trocar({ currentPassword: DevelopmentUsers.PASSWORD, newPassword: NOVA_SENHA }, null).expect(401);
  });
});
