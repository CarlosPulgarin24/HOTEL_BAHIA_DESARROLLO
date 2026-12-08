import { createParamDecorator, type ExecutionContext, SetMetadata } from '@nestjs/common';
import type { Rol } from './entities/user.entity.js';

export const ES_PUBLICO = 'esPublico';
export const ROLES_PERMITIDOS = 'rolesPermitidos';

/** Datos del usuario que viajan dentro del JWT. */
export interface UsuarioToken {
  sub: number;
  email: string;
  rol: Rol;
  nombre: string;
}

/** La ruta no exige iniciar sesión (catálogo, /health, /version, login). */
export const Publico = () => SetMetadata(ES_PUBLICO, true);

/** Solo los roles indicados pueden usar la ruta. Ej.: @Roles('ADMINISTRADOR') */
export const Roles = (...roles: Rol[]) => SetMetadata(ROLES_PERMITIDOS, roles);

/** Inyecta el usuario autenticado: perfil(@UsuarioActual() u: UsuarioToken) */
export const UsuarioActual = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): UsuarioToken =>
    ctx.switchToHttp().getRequest<{ user: UsuarioToken }>().user,
);
