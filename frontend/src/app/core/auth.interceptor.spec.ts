import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('authInterceptor', () => {
  let http: HttpClient;
  let ctrl: HttpTestingController;
  const auth = { token: null as string | null, logout: vi.fn() };
  const router = { navigate: vi.fn().mockResolvedValue(true) };

  beforeEach(() => {
    auth.token = null;
    auth.logout.mockReset();
    router.navigate.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: router },
      ],
    });
    http = TestBed.inject(HttpClient);
    ctrl = TestBed.inject(HttpTestingController);
  });

  afterEach(() => ctrl.verify());

  it('sin sesión no agrega cabecera', () => {
    http.get('/x').subscribe();
    const req = ctrl.expectOne('/x');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('con sesión agrega Authorization: Bearer', () => {
    auth.token = 'tok';
    http.get('/x').subscribe();
    const req = ctrl.expectOne('/x');
    expect(req.request.headers.get('Authorization')).toBe('Bearer tok');
    req.flush({});
  });

  it('si el token vence (401) cierra sesión y va al login', () => {
    auth.token = 'vencido';
    http.get('/x').subscribe({ error: () => undefined });
    ctrl.expectOne('/x').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(auth.logout).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('otros errores solo se propagan', () => {
    auth.token = 'tok';
    let status = 0;
    http.get('/x').subscribe({ error: (e) => (status = e.status) });
    ctrl.expectOne('/x').flush(null, { status: 403, statusText: 'Forbidden' });
    expect(status).toBe(403);
    expect(auth.logout).not.toHaveBeenCalled();
  });
});
