import { type CanActivate, type ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '@/auth/decorators/roles.decorator.js';
import type { User } from '@/users/entities/user.entity.js';
import type { UserRole } from '@/users/enums/user-role.enum.js';

@Injectable()
export class RolesGuard implements CanActivate {

  public static readonly FORBIDDEN = 'Você não tem permissão para acessar este recurso';

  constructor(private readonly reflector: Reflector) {}

  public canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<UserRole[] | undefined>(ROLES_KEY, [context.getHandler(), context.getClass()]);

    if (!roles) {
      return true;
    }

    const user = context.switchToHttp().getRequest<{ user?: User }>().user;

    if (!user || !roles.includes(user.role)) {
      throw new ForbiddenException(RolesGuard.FORBIDDEN);
    }

    return true;
  }
}
