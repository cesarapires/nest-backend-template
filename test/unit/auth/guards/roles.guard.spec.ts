import { type ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from '@/auth/guards/roles.guard.js';
import type { User } from '@/users/entities/user.entity.js';
import { UserRole } from '@/users/enums/user-role.enum.js';

describe('RolesGuard', () => {
  function contexto(user?: Partial<User>): ExecutionContext {
    return {
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    } as unknown as ExecutionContext;
  }

  function guardExigindo(roles?: UserRole[]): RolesGuard {
    const reflector = new Reflector();
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue(roles);
    return new RolesGuard(reflector);
  }

  it('deve liberar rota sem papel exigido', () => {
    expect(guardExigindo().canActivate(contexto())).toBe(true);
  });

  it('deve liberar usuário com o papel exigido', () => {
    expect(guardExigindo([UserRole.ADMIN]).canActivate(contexto({ role: UserRole.ADMIN }))).toBe(true);
  });

  it('deve liberar usuário com qualquer um dos papéis exigidos', () => {
    expect(guardExigindo([UserRole.USER, UserRole.ADMIN]).canActivate(contexto({ role: UserRole.USER }))).toBe(true);
  });

  it('deve barrar usuário sem o papel exigido', () => {
    expect(() => guardExigindo([UserRole.ADMIN]).canActivate(contexto({ role: UserRole.USER }))).toThrow(ForbiddenException);
  });

  it('deve barrar quando não há usuário na requisição', () => {
    expect(() => guardExigindo([UserRole.ADMIN]).canActivate(contexto())).toThrow(ForbiddenException);
  });
});
