import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiNoContentResponse, ApiOperation } from '@nestjs/swagger';
import { ProblemDetails } from '@/http/problem-details.js';

export function RequestPasswordResetDocs(): MethodDecorator {
  return applyDecorators(
    ApiOperation({
      summary: 'Envia o link para criar uma nova senha',
      description:
        'Responde 204 mesmo quando o e-mail não é de ninguém, para não revelar quem tem conta. '
        + 'O link vale por PASSWORD_RESET_TTL_MINUTES (padrão 60) e um novo pedido invalida os anteriores.',
    }),
    ApiNoContentResponse({ description: 'Pedido recebido' }),
    ApiBadRequestResponse({ type: ProblemDetails, description: 'E-mail inválido' }),
  );
}
