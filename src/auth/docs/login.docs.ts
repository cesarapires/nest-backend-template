import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { ProblemDetails } from '@/http/problem-details.js';
import { TokensResponseDto } from '@/auth/dto/response/tokens-response.dto.js';

export function LoginDocs(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Autentica com e-mail e senha e abre uma sessão' }),
    ApiOkResponse({ type: TokensResponseDto }),
    ApiBadRequestResponse({ type: ProblemDetails, description: 'Dados inválidos' }),
    ApiUnauthorizedResponse({ type: ProblemDetails, description: 'E-mail ou senha inválidos' }),
  );
}
