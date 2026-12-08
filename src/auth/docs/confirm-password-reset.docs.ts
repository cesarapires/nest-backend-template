import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation } from '@nestjs/swagger';
import { TokensResponseDto } from '@/auth/dto/response/tokens-response.dto.js';
import { ProblemDetails } from '@/http/problem-details.js';

export function ConfirmPasswordResetDocs(): MethodDecorator {
  return applyDecorators(
    ApiOperation({
      summary: 'Grava a nova senha e já entra',
      description: 'Encerra as outras sessões do usuário e abre uma nova. O link só vale uma vez.',
    }),
    ApiOkResponse({ type: TokensResponseDto }),
    ApiBadRequestResponse({ type: ProblemDetails, description: 'Senha fora das regras ou link inválido, expirado ou já usado' }),
  );
}
