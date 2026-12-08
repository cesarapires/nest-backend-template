import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { User } from '@/users/entities/user.entity.js';

export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext): User => context.switchToHttp().getRequest<{ user: User }>().user);
