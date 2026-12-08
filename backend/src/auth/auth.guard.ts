import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ES_PUBLICO, ROLES_PERMITIDOS, type UsuarioToken } from './decorators.js';
import type { Rol } from './entities/user.entity.js';

/**
 * Guard global (se registra en AuthModule con APP_GUARD):
 * 1. Rutas con @Publico() pasan sin token.
 * 2. El resto exige "Authorization: Bearer <jwt>" válido → 401 si no.
 * 3. Si la ruta tiene @Roles(...), el rol del token debe estar en la lista → 403 si no.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const destino = [ctx.getHandler(), ctx.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(ES_PUBLICO, destino)) return true;

    const req = ctx.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
      user?: UsuarioToken;
    }>();
    const [tipo, token] = (req.headers.authorization ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) throw new UnauthorizedException('Debe iniciar sesión');

    try {
      req.user = await this.jwt.verifyAsync<UsuarioToken>(token);
    } catch {
      throw new UnauthorizedException('Sesión inválida o vencida');
    }

    const roles = this.reflector.getAllAndOverride<Rol[] | undefined>(ROLES_PERMITIDOS, destino);
    if (roles?.length && !roles.includes(req.user.rol)) {
      throw new ForbiddenException('No tiene permiso para esta acción');
    }
    return true;
  }
}
