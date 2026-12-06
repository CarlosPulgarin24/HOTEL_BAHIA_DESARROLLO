import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { CatalogoService } from './catalogo.service';

describe('CatalogoService', () => {
  let service: CatalogoService;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/catalogo/tipos`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CatalogoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sin filtros consulta /catalogo/tipos sin parámetros', () => {
    service.buscar().subscribe();
    const req = http.expectOne(url);
    expect(req.request.params.keys()).toEqual([]);
    req.flush([]);
  });

  it('envía solo los filtros con valor', () => {
    service
      .buscar({ llegada: '2099-01-10', salida: '', huespedes: 2, tipoId: null, precioMax: 0 })
      .subscribe();
    const req = http.expectOne((r) => r.url === url);
    expect(req.request.params.keys()).toEqual(['llegada', 'huespedes', 'precioMax']);
    expect(req.request.params.get('huespedes')).toBe('2');
    expect(req.request.params.get('precioMax')).toBe('0');
    req.flush([]);
  });
});
