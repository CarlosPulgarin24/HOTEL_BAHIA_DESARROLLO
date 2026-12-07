import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Header } from './header';

describe('Header', () => {
  it('muestra la marca y los enlaces del menú', async () => {
    TestBed.configureTestingModule({ imports: [Header], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const html = fixture.nativeElement as HTMLElement;
    expect(html.querySelector('.marca')?.textContent).toContain('Hotel Bahía');
    const enlaces = Array.from(html.querySelectorAll('nav a')).map((a) => ({
      texto: a.textContent?.trim(),
      ruta: a.getAttribute('href'),
    }));
    expect(enlaces).toEqual([
      { texto: 'Inicio', ruta: '/' },
      { texto: 'Habitaciones', ruta: '/catalogo' },
    ]);
  });
});
