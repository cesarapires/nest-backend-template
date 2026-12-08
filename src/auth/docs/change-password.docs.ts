import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiOkResponse, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { TokensResponseDto } from '@/auth/dto/response/tokens-response.dto.js';
import { ProblemDetails } from '@/http/problem-details.js';

export function ChangePasswordDocs(): MethodDecorator {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: 'Troca a senha de quem está logado',
      description: 'Confere a senha atual e grava a nova. Encerra todas as sessões do usuário e devolve uma sessão nova para continuar logado.',
    }),
    ApiOkResponse({ type: TokensResponseDto }),
    ApiBadRequestResponse({ type: ProblemDetails, description: 'Senha atual incorreta ou nova senha fora das regras' }),
    ApiUnauthorizedResponse({ type: ProblemDetails, description: 'Faça login para continuar' }),
  );
}
