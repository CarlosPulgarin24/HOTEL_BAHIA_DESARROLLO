import { ForbiddenException, UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import type { JwtService } from '@nestjs/jwt';
import { AuthGuard } from './auth.guard.js';
import { ES_PUBLICO, ROLES_PERMITIDOS } from './decorators.js';

function contexto(authorization?: string) {
  const req: { headers: Record<string, string | undefined>; user?: unknown } = {
    headers: { authorization },
  };
  const ctx = {
    getHandler: () => 'handler',
    getClass: () => 'clase',
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
  return { ctx, req };
}

describe('AuthGuard', () => {
  const jwt = { verifyAsync: vi.fn() };
  let meta: Record<string, unknown>;
  const reflector = { getAllAndOverride: vi.fn((k: string) => meta[k]) };
  const guard = new AuthGuard(jwt as unknown as JwtService, reflector as unknown as Reflector);

  beforeEach(() => {
    meta = {};
    jwt.verifyAsync.mockReset();
  });

  it('deja pasar rutas públicas sin token', async () => {
    meta[ES_PUBLICO] = true;
    await expect(guard.canActivate(contexto().ctx)).resolves.toBe(true);
    expect(jwt.verifyAsync).not.toHaveBeenCalled();
  });

  it('sin token responde 401', async () => {
    await expect(guard.canActivate(contexto().ctx)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('con un esquema distinto de Bearer responde 401', async () => {
    await expect(guard.canActivate(contexto('Basic abc').ctx)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('token inválido o vencido responde 401', async () => {
    jwt.verifyAsync.mockRejectedValue(new Error('jwt expired'));
    await expect(guard.canActivate(contexto('Bearer malo').ctx)).rejects.toThrow('Sesión inválida o vencida');
  });

  it('token válido sin roles exigidos: pasa y guarda el usuario en la petición', async () => {
    jwt.verifyAsync.mockResolvedValue({ sub: 1, rol: 'HUESPED' });
    const { ctx, req } = contexto('Bearer bueno');
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(req.user).toEqual({ sub: 1, rol: 'HUESPED' });
  });

  it('rol permitido: pasa', async () => {
    meta[ROLES_PERMITIDOS] = ['ADMINISTRADOR'];
    jwt.verifyAsync.mockResolvedValue({ sub: 1, rol: 'ADMINISTRADOR' });
    await expect(guard.canActivate(contexto('Bearer bueno').ctx)).resolves.toBe(true);
  });

  it('rol no permitido responde 403', async () => {
    meta[ROLES_PERMITIDOS] = ['ADMINISTRADOR'];
    jwt.verifyAsync.mockResolvedValue({ sub: 2, rol: 'HUESPED' });
    await expect(guard.canActivate(contexto('Bearer bueno').ctx)).rejects.toBeInstanceOf(ForbiddenException);
  });
});
