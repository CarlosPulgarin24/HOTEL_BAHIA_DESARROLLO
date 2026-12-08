import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { soloRoles } from './auth.guard';
import { AuthService, Rol } from './auth.service';

describe('soloRoles', () => {
  let rol: Rol | null;
  const auth = {
    autenticado: () => rol !== null,
    tieneRol: (...roles: Rol[]) => rol !== null && roles.includes(rol),
  };

  function ejecutar(...roles: Rol[]) {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
    return TestBed.runInInjectionContext(() =>
      soloRoles(...roles)({} as ActivatedRouteSnapshot, { url: '/admin/inventario' } as RouterStateSnapshot),
    );
  }

  const url = (r: unknown) => TestBed.inject(Router).serializeUrl(r as UrlTree);

  it('sin sesión redirige al login recordando la ruta', () => {
    rol = null;
    expect(url(ejecutar('ADMINISTRADOR'))).toBe('/login?volver=%2Fadmin%2Finventario');
  });

  it('con el rol correcto deja pasar', () => {
    rol = 'ADMINISTRADOR';
    expect(ejecutar('ADMINISTRADOR')).toBe(true);
  });

  it('con otro rol redirige al inicio', () => {
    rol = 'HUESPED';
    expect(url(ejecutar('ADMINISTRADOR'))).toBe('/');
  });

  it('sin roles exigidos basta con tener sesión', () => {
    rol = 'HUESPED';
    expect(ejecutar()).toBe(true);
  });
});
