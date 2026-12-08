import { EnvUtils } from '@/utils/env.utils.js';
import { AppEnvironment } from './enums/app-environment.enum.js';

export class AppEnvironmentConfig {

  public static current(): AppEnvironment {
    const value = EnvUtils.getOptional('APP_ENV', AppEnvironment.DEVELOPMENT);
    const environments = Object.values(AppEnvironment) as string[];

    if (!environments.includes(value)) {
      throw new Error(`APP_ENV deve ser um destes valores: ${environments.join(', ')}`);
    }

    return value as AppEnvironment;
  }

  public static isProduction(): boolean {
    return AppEnvironmentConfig.current() === AppEnvironment.PRODUCTION;
  }
}
