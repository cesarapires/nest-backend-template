import { type ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';
import { IS_OPTIONAL_AUTH_KEY } from '@/auth/decorators/optional-auth.decorator.js';
import { IS_PUBLIC_KEY } from '@/auth/decorators/public.decorator.js';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {

  public static readonly UNAUTHENTICATED = 'Faça login para continuar';

  constructor(private readonly reflector: Reflector) {
    super();
  }

  public override canActivate(context: ExecutionContext) {
    if (this.hasMetadata(IS_PUBLIC_KEY, context)) {
      return true;
    }

    if (this.hasMetadata(IS_OPTIONAL_AUTH_KEY, context) && !context.switchToHttp().getRequest<Request>().headers.authorization) {
      return true;
    }

    return super.canActivate(context);
  }

  public override handleRequest<TUser>(error: unknown, user: TUser | false): TUser {
    if (error || !user) {
      throw new UnauthorizedException(JwtAuthGuard.UNAUTHENTICATED);
    }

    return user;
  }

  private hasMetadata(key: string, context: ExecutionContext): boolean {
    return this.reflector.getAllAndOverride<boolean>(key, [context.getHandler(), context.getClass()]) === true;
  }
}
