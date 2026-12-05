import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Header } from './header';

describe('Header', () => {
  it('muestra la marca y el enlace de inicio', async () => {
    TestBed.configureTestingModule({ imports: [Header], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const html = fixture.nativeElement as HTMLElement;
    expect(html.querySelector('.marca')?.textContent).toContain('Hotel Bahía');
    expect(html.querySelector('nav a')?.textContent).toContain('Inicio');
  });
});
