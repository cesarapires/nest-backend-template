import { AppEnvironmentConfig } from '@/config/app-environment.config.js';
import { EnvUtils } from '@/utils/env.utils.js';
import { EmailProvider } from './enums/email-provider.enum.js';

export class EmailConfig {

  public static readonly PROVIDER = EmailConfig.parseProvider(EnvUtils.getOptional('EMAIL_PROVIDER', EmailProvider.LOG));

  public static readonly FROM = EnvUtils.getOptional('EMAIL_FROM', 'App <onboarding@resend.dev>');

  public static readonly BRAND_NAME = EnvUtils.getOptional('EMAIL_BRAND_NAME', 'App');

  public static readonly RESEND_API_KEY = EmailConfig.PROVIDER === EmailProvider.RESEND ? EnvUtils.getRequired('RESEND_API_KEY') : '';

  public static readonly OVERRIDE_TO = EmailConfig.parseOverrideTo(EnvUtils.getOptional('EMAIL_OVERRIDE_TO', ''));

  private static parseProvider(value: string): EmailProvider {
    const providers = Object.values(EmailProvider) as string[];

    if (!providers.includes(value)) {
      throw new Error(`EMAIL_PROVIDER deve ser um destes valores: ${providers.join(', ')}`);
    }

    return value as EmailProvider;
  }

  private static parseOverrideTo(value: string): string | null {
    if (!value) {
      return null;
    }

    if (AppEnvironmentConfig.isProduction()) {
      throw new Error('EMAIL_OVERRIDE_TO não pode ser usado em produção: todos os e-mails iriam para um único endereço');
    }

    return value;
  }
}
