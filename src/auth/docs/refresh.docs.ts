import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { ProblemDetails } from '@/http/problem-details.js';
import { TokensResponseDto } from '@/auth/dto/response/tokens-response.dto.js';

export function RefreshDocs(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Troca o refresh token por um novo par de tokens' }),
    ApiOkResponse({ type: TokensResponseDto }),
    ApiUnauthorizedResponse({ type: ProblemDetails, description: 'Sessão inválida ou expirada' }),
  );
}
