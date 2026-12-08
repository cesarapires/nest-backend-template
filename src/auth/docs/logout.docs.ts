import { applyDecorators } from '@nestjs/common';
import { ApiNoContentResponse, ApiOperation } from '@nestjs/swagger';

export function LogoutDocs(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Encerra a sessão do refresh token informado' }),
    ApiNoContentResponse({ description: 'Sessão encerrada (ou já inexistente)' }),
  );
}
