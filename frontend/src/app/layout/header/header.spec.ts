import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService, Usuario } from '../../core/auth.service';
import { Header } from './header';

describe('Header', () => {
  const usuario = signal<Usuario | null>(null);
  const logout = vi.fn();

  async function crear() {
    TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { usuario, logout } },
      ],
    });
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    return { fixture, html: fixture.nativeElement as HTMLElement };
  }

  beforeEach(() => usuario.set(null));

  it('muestra la marca, los enlaces y "Ingresar" sin sesión', async () => {
    const { html } = await crear();
    expect(html.querySelector('.marca')?.textContent).toContain('Hotel Bahía');
    expect(html.querySelector('nav a')?.textContent).toContain('Inicio');
    expect(html.textContent).toContain('Ingresar');
  });

  it('con sesión muestra el nombre y permite salir', async () => {
    usuario.set({ id: 1, email: 'a@h.com', nombre: 'Ana', rol: 'HUESPED' });
    const { fixture, html } = await crear();
    expect(html.querySelector('.usuario')?.textContent).toContain('Ana');
    (html.querySelector('.salir') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(logout).toHaveBeenCalled();
  });

  it('muestra el enlace a Inventario solo al administrador', async () => {
    usuario.set({ id: 1, email: 'r@h.com', nombre: 'Rosa', rol: 'RECEPCIONISTA' });
    let { html } = await crear();
    expect(html.querySelector('a[href="/admin/inventario"]')).toBeNull();

    TestBed.resetTestingModule();
    usuario.set({ id: 2, email: 'a@h.com', nombre: 'Admin', rol: 'ADMINISTRADOR' });
    ({ html } = await crear());
    expect(html.querySelector('a[href="/admin/inventario"]')?.textContent).toContain('Inventario');
  });
});
