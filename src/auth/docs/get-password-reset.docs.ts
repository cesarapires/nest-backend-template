import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation } from '@nestjs/swagger';
import { PasswordResetResponseDto } from '@/auth/dto/response/password-reset-response.dto.js';
import { ProblemDetails } from '@/http/problem-details.js';

export function GetPasswordResetDocs(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Confere o link de nova senha e diz de quem é a conta' }),
    ApiOkResponse({ type: PasswordResetResponseDto }),
    ApiBadRequestResponse({ type: ProblemDetails, description: 'Link inválido, expirado ou já usado' }),
  );
}
