import { applyDecorators } from '@nestjs/common';
import { ApiBadGatewayResponse, ApiBearerAuth, ApiOkResponse, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { ProblemDetails } from '@/http/problem-details.js';
import { EmailHealthResponseDto } from '@/health/dto/response/email-health-response.dto.js';

export function EmailHealthCheckDocs(): MethodDecorator {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: 'Envia um e-mail de teste para o usuário logado' }),
    ApiOkResponse({ type: EmailHealthResponseDto }),
    ApiUnauthorizedResponse({ type: ProblemDetails, description: 'Faça login para continuar' }),
    ApiBadGatewayResponse({ type: ProblemDetails, description: 'Não foi possível enviar o e-mail' }),
  );
}
