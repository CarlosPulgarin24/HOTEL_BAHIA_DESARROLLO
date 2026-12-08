import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService, Sesion } from './auth.service';

const SESION: Sesion = {
  accessToken: 'a.b.c',
  usuario: { id: 1, email: 'admin@hotelbahia.com', nombre: 'Admin', rol: 'ADMINISTRADOR' },
};

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  function crear() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => http.verify());

  it('sin sesión guardada no está autenticado', () => {
    crear();
    expect(auth.autenticado()).toBe(false);
    expect(auth.token).toBeNull();
    expect(auth.tieneRol('ADMINISTRADOR')).toBe(false);
  });

  it('login guarda el token, el usuario y lo persiste', () => {
    crear();
    auth.login('admin@hotelbahia.com', 'x').subscribe();
    const req = http.expectOne((r) => r.url.endsWith('/auth/login'));
    expect(req.request.body).toEqual({ email: 'admin@hotelbahia.com', password: 'x' });
    req.flush(SESION);
    expect(auth.token).toBe('a.b.c');
    expect(auth.usuario()?.nombre).toBe('Admin');
    expect(auth.tieneRol('ADMINISTRADOR', 'RECEPCIONISTA')).toBe(true);
    expect(auth.tieneRol('HUESPED')).toBe(false);
    expect(localStorage.getItem('hotel-bahia.sesion')).toContain('a.b.c');
  });

  it('recupera la sesión guardada al recargar la página', () => {
    localStorage.setItem('hotel-bahia.sesion', JSON.stringify(SESION));
    crear();
    expect(auth.autenticado()).toBe(true);
  });

  it('ignora una sesión guardada corrupta', () => {
    localStorage.setItem('hotel-bahia.sesion', '{no es json');
    crear();
    expect(auth.autenticado()).toBe(false);
  });

  it('registro envía nombre, email y contraseña', () => {
    crear();
    auth.registro('Ana', 'ana@c.com', '12345678').subscribe();
    const req = http.expectOne((r) => r.url.endsWith('/auth/registro'));
    expect(req.request.body).toEqual({ nombre: 'Ana', email: 'ana@c.com', password: '12345678' });
    req.flush({ ...SESION, usuario: { ...SESION.usuario, rol: 'HUESPED' } });
    expect(auth.tieneRol('HUESPED')).toBe(true);
  });

  it('logout borra la sesión', () => {
    localStorage.setItem('hotel-bahia.sesion', JSON.stringify(SESION));
    crear();
    auth.logout();
    expect(auth.autenticado()).toBe(false);
    expect(localStorage.getItem('hotel-bahia.sesion')).toBeNull();
  });
});
