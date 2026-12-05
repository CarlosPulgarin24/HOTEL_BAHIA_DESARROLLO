import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { buildInfo } from '../../core/build-info';
import { Footer } from './footer';

describe('Footer', () => {
  let fixture: ComponentFixture<Footer>;
  let http: HttpTestingController;

  const texto = (id: string) =>
    (fixture.nativeElement as HTMLElement).querySelector(`[data-testid="${id}"]`)?.textContent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Footer],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Footer);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('muestra la versión y el commit de la web', () => {
    http.expectOne(`${environment.apiUrl}/version`);
    expect(texto('version-web')).toContain(`Web v${buildInfo.version}`);
    expect(texto('version-web')).toContain('local');
  });

  it('muestra "consultando" mientras llega la respuesta de la API', () => {
    http.expectOne(`${environment.apiUrl}/version`);
    expect(texto('version-api')).toContain('consultando');
  });

  it('muestra la versión de la API con el commit abreviado', async () => {
    http
      .expectOne(`${environment.apiUrl}/version`)
      .flush({ version: '0.0.1', commit: '06d1b7e1234567890' });
    await fixture.whenStable();
    expect(texto('version-api')).toContain('API v0.0.1 (06d1b7e)');
  });

  it('avisa si la API no responde', async () => {
    http
      .expectOne(`${environment.apiUrl}/version`)
      .flush(null, { status: 0, statusText: 'Unknown Error' });
    await fixture.whenStable();
    expect(texto('version-api')).toContain('API no disponible');
  });
});
