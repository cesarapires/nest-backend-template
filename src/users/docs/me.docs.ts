import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { ProblemDetails } from '@/http/problem-details.js';
import { UserResponseDto } from '@/users/dto/response/user-response.dto.js';

export function MeDocs(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Devolve o usuário logado' }),
    ApiOkResponse({ type: UserResponseDto }),
    ApiUnauthorizedResponse({ type: ProblemDetails, description: 'Faça login para continuar' }),
  );
}
