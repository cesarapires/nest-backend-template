import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_OPTIONAL_AUTH_KEY } from '@/auth/decorators/optional-auth.decorator.js';
import { IS_PUBLIC_KEY } from '@/auth/decorators/public.decorator.js';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard.js';

describe('JwtAuthGuard', () => {
  const validarToken = vi.spyOn(AuthGuard('jwt').prototype, 'canActivate').mockReturnValue(true);

  afterEach(() => {
    validarToken.mockClear();
  });

  function contexto(authorization?: string): ExecutionContext {
    return {
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({ getRequest: () => ({ headers: { authorization } }) }),
    } as unknown as ExecutionContext;
  }

  function guardCom(metadados: string[]): JwtAuthGuard {
    const reflector = new Reflector();
    vi.spyOn(reflector, 'getAllAndOverride').mockImplementation((chave: unknown) => metadados.includes(chave as string));
    return new JwtAuthGuard(reflector);
  }

  it('deve liberar rota pública sem conferir o token', () => {
    expect(guardCom([IS_PUBLIC_KEY]).canActivate(contexto())).toBe(true);
    expect(validarToken).not.toHaveBeenCalled();
  });

  it('deve liberar rota de login opcional quando não há token', () => {
    expect(guardCom([IS_OPTIONAL_AUTH_KEY]).canActivate(contexto())).toBe(true);
    expect(validarToken).not.toHaveBeenCalled();
  });

  it('deve conferir o token na rota de login opcional quando ele é enviado', () => {
    expect(guardCom([IS_OPTIONAL_AUTH_KEY]).canActivate(contexto('Bearer abc'))).toBe(true);

    expect(validarToken).toHaveBeenCalled();
  });

  it('deve conferir o token nas demais rotas', () => {
    expect(guardCom([]).canActivate(contexto())).toBe(true);

    expect(validarToken).toHaveBeenCalled();
  });
});
