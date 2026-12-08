import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiOperation } from '@nestjs/swagger';
import { ProblemDetails } from '@/http/problem-details.js';
import { UserResponseDto } from '@/users/dto/response/user-response.dto.js';

export function RegisterDocs(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Cadastra um usuário' }),
    ApiCreatedResponse({ type: UserResponseDto }),
    ApiBadRequestResponse({ type: ProblemDetails, description: 'Dados inválidos' }),
    ApiConflictResponse({ type: ProblemDetails, description: 'E-mail já cadastrado' }),
  );
}
