import { BadGatewayException, Controller, HttpCode, HttpStatus, Logger, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '@/auth/decorators/current-user.decorator.js';
import { EmailConfig } from '@/email/email.config.js';
import { EmailDeliveryError } from '@/email/errors/email-delivery.error.js';
import { EmailService } from '@/email/email.service.js';
import type { User } from '@/users/entities/user.entity.js';
import { EmailHealthCheckDocs } from './docs/email-health-check.docs.js';
import { EmailHealthResponseDto } from './dto/response/email-health-response.dto.js';

@ApiTags('health')
@Controller('health/email')
export class EmailHealthController {

  private static readonly DELIVERY_FAILED = 'Não foi possível enviar o e-mail';

  private readonly logger = new Logger(EmailHealthController.name);

  constructor(private readonly emailService: EmailService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @EmailHealthCheckDocs()
  public async check(@CurrentUser() user: User): Promise<EmailHealthResponseDto> {
    try {
      await this.emailService.send(user.email, 'connection-test', { sentAt: new Date().toISOString() });
    } catch (error) {
      if (error instanceof EmailDeliveryError) {
        this.logger.error(error.message);
        throw new BadGatewayException(EmailHealthController.DELIVERY_FAILED);
      }

      throw error;
    }

    return new EmailHealthResponseDto(user.email, EmailConfig.OVERRIDE_TO ?? user.email, EmailConfig.PROVIDER);
  }
}
