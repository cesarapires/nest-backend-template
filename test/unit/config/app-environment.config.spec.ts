import { AppEnvironmentConfig } from '@/config/app-environment.config.js';
import { AppEnvironment } from '@/config/enums/app-environment.enum.js';

describe('AppEnvironmentConfig', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('deve considerar desenvolvimento quando APP_ENV não está definido', () => {
    vi.stubEnv('APP_ENV', undefined);

    expect(AppEnvironmentConfig.current()).toBe(AppEnvironment.DEVELOPMENT);
  });

  it.each([
    ['development', AppEnvironment.DEVELOPMENT],
    ['homolog', AppEnvironment.HOMOLOG],
    ['production', AppEnvironment.PRODUCTION],
  ])('deve ler o ambiente %s', (valor, esperado) => {
    vi.stubEnv('APP_ENV', valor);

    expect(AppEnvironmentConfig.current()).toBe(esperado);
  });

  it('deve tratar só production como produção', () => {
    vi.stubEnv('APP_ENV', 'homolog');

    expect(AppEnvironmentConfig.isProduction()).toBe(false);
  });

  it('não deve depender do NODE_ENV', () => {
    vi.stubEnv('APP_ENV', 'homolog');
    vi.stubEnv('NODE_ENV', 'production');

    expect(AppEnvironmentConfig.isProduction()).toBe(false);
  });

  it('deve recusar ambiente desconhecido', () => {
    vi.stubEnv('APP_ENV', 'staging');

    expect(() => AppEnvironmentConfig.current()).toThrow('APP_ENV deve ser um destes valores: development, homolog, production');
  });
});
