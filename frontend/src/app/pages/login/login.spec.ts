import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { Login } from './login';

describe('Login', () => {
  const auth = { login: vi.fn(), registro: vi.fn() };
  const router = { navigateByUrl: vi.fn().mockResolvedValue(true) };
  let volver: string | null;

  async function crear() {
    TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: router },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(volver ? { volver } : {}) } },
        },
      ],
    });
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
    const comp = fixture.componentInstance as unknown as {
      form: { setValue(v: object): void };
      enviar(): void;
      cambiarModo(): void;
    };
    return { fixture, comp, html: fixture.nativeElement as HTMLElement };
  }

  beforeEach(() => {
    volver = null;
    auth.login.mockReset();
    auth.registro.mockReset();
    router.navigateByUrl.mockClear();
  });

  it('formulario inválido no llama al backend y muestra un aviso', async () => {
    const { fixture, comp, html } = await crear();
    comp.enviar();
    fixture.detectChanges();
    expect(auth.login).not.toHaveBeenCalled();
    expect(html.querySelector('.error')?.textContent).toContain('Revisa los datos');
  });

  it('login correcto vuelve a la ruta pedida', async () => {
    volver = '/admin/inventario';
    auth.login.mockReturnValue(of({}));
    const { comp } = await crear();
    comp.form.setValue({ nombre: '', email: 'admin@hotelbahia.com', password: 'Admin2026*' });
    comp.enviar();
    expect(auth.login).toHaveBeenCalledWith('admin@hotelbahia.com', 'Admin2026*');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/admin/inventario');
  });

  it('login correcto sin ruta pedida va al inicio', async () => {
    auth.login.mockReturnValue(of({}));
    const { comp } = await crear();
    comp.form.setValue({ nombre: '', email: 'a@b.com', password: '12345678' });
    comp.enviar();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });

  it('muestra el mensaje del backend si las credenciales fallan', async () => {
    auth.login.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 401, error: { message: 'Email o contraseña incorrectos' } })),
    );
    const { fixture, comp, html } = await crear();
    comp.form.setValue({ nombre: '', email: 'a@b.com', password: '12345678' });
    comp.enviar();
    fixture.detectChanges();
    expect(html.querySelector('.error')?.textContent).toContain('Email o contraseña incorrectos');
  });

  it('une los mensajes de validación (lista) y avisa sin conexión', async () => {
    const { fixture, comp, html } = await crear();
    comp.form.setValue({ nombre: '', email: 'a@b.com', password: '12345678' });
    auth.login.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 400, error: { message: ['uno', 'dos'] } })),
    );
    comp.enviar();
    fixture.detectChanges();
    expect(html.querySelector('.error')?.textContent).toContain('uno. dos');
    auth.login.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    comp.enviar();
    fixture.detectChanges();
    expect(html.querySelector('.error')?.textContent).toContain('No hay conexión');
  });

  it('en modo registro exige nombre y llama a registro', async () => {
    auth.registro.mockReturnValue(of({}));
    const { fixture, comp, html } = await crear();
    comp.cambiarModo();
    fixture.detectChanges();
    expect(html.querySelector('h1')?.textContent).toContain('Crear cuenta');
    comp.form.setValue({ nombre: ' ', email: 'ana@c.com', password: '12345678' });
    comp.enviar();
    expect(auth.registro).not.toHaveBeenCalled();
    comp.form.setValue({ nombre: 'Ana', email: 'ana@c.com', password: '12345678' });
    comp.enviar();
    expect(auth.registro).toHaveBeenCalledWith('Ana', 'ana@c.com', '12345678');
  });
});
