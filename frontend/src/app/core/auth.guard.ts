import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, Rol } from './auth.service';

/**
 * Protege rutas por rol. Uso en app.routes.ts:
 *   { path: 'admin/inventario', canActivate: [soloRoles('ADMINISTRADOR')], ... }
 * Sin sesión → /login?volver=<ruta>. Con otro rol → inicio.
 * Sin roles → basta con haber iniciado sesión.
 */
export function soloRoles(...roles: Rol[]): CanActivateFn {
  return (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.autenticado()) {
      return router.createUrlTree(['/login'], { queryParams: { volver: state.url } });
    }
    return roles.length === 0 || auth.tieneRol(...roles) ? true : router.createUrlTree(['/']);
  };
}
