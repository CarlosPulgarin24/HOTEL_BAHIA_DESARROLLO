import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { TipoCatalogo } from '../../core/catalogo.service';
import { Catalogo } from './catalogo';

const SEMILLA: TipoCatalogo[] = [
  {
    id: 1,
    nombre: 'Sencilla',
    descripcion: 'Vista al jardín',
    capacidad: 2,
    tarifaBase: 180000,
    amenidades: ['Wi-Fi', 'TV'],
    imagenes: ['https://picsum.photos/seed/sencilla/600/400'],
    habitacionesDisponibles: 6,
  },
  {
    id: 2,
    nombre: 'Doble',
    descripcion: 'Dos camas dobles',
    capacidad: 4,
    tarifaBase: 280000,
    amenidades: ['Wi-Fi'],
    imagenes: [],
    habitacionesDisponibles: 1,
  },
];

describe('Catalogo', () => {
  let fixture: ComponentFixture<Catalogo>;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/catalogo/tipos`;

  const html = () => fixture.nativeElement as HTMLElement;
  const todos = (sel: string) => Array.from(html().querySelectorAll(sel));
  const texto = (sel: string) => html().querySelector(sel)?.textContent ?? '';
  const escribir = (nombre: string, valor: string) => {
    const el = html().querySelector<HTMLInputElement>(`[formControlName="${nombre}"]`)!;
    el.value = valor;
    el.dispatchEvent(new Event('input'));
  };
  const enviar = async () => {
    html().querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };
  const responder = async (datos: TipoCatalogo[]) => {
    http.expectOne((r) => r.url === url).flush(datos);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [Catalogo],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Catalogo);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('al abrir muestra "buscando" y luego todos los tipos', async () => {
    expect(texto('[data-testid="cargando"]')).toContain('Buscando');
    await responder(SEMILLA);

    const tarjetas = todos('[data-testid="tipo"]');
    expect(tarjetas).toHaveLength(2);
    expect(tarjetas[0].textContent).toContain('Sencilla');
    expect(tarjetas[0].textContent).toContain('6 habitaciones disponibles');
    expect(tarjetas[1].textContent).toContain('1 habitación disponible');
    expect(texto('[data-testid="precio"]').replace(/\s/g, ' ')).toMatch(/\$ ?180\.000/);
  });

  it('llena la lista de tipos con la primera consulta', async () => {
    await responder(SEMILLA);
    const opciones = todos('select option').map((o) => o.textContent?.trim());
    expect(opciones).toEqual(['Todos', 'Sencilla', 'Doble']);
  });

  it('envía los filtros escritos al pulsar Buscar', async () => {
    await responder(SEMILLA);
    escribir('llegada', '2099-01-10');
    escribir('salida', '2099-01-12');
    escribir('huespedes', '3');
    escribir('precioMax', '300000');
    await enviar();

    const req = http.expectOne((r) => r.url === url);
    expect(req.request.params.get('llegada')).toBe('2099-01-10');
    expect(req.request.params.get('salida')).toBe('2099-01-12');
    expect(req.request.params.get('huespedes')).toBe('3');
    expect(req.request.params.get('precioMax')).toBe('300000');
    expect(req.request.params.has('precioMin')).toBe(false);
    req.flush([SEMILLA[1]]);
    await fixture.whenStable();

    expect(todos('[data-testid="tipo"]')).toHaveLength(1);
    expect(texto('.nota')).toContain('habitaciones libres');
  });

  it('no consulta la API si el formulario es inválido y explica por qué', async () => {
    await responder(SEMILLA);
    escribir('llegada', '2099-01-10');
    escribir('huespedes', '0');
    escribir('precioMin', '-5');
    await enviar();

    http.expectNone(() => true);
    const errores = texto('[data-testid="errores"]');
    expect(errores).toContain('llegada y la de salida');
    expect(errores).toContain('entre 1 y 20');
    expect(errores).toContain('no pueden ser negativos');
  });

  it('muestra un aviso cuando ningún tipo cumple los filtros', async () => {
    await responder([]);
    expect(texto('[data-testid="vacio"]')).toContain('No hay habitaciones');
  });

  it('muestra los mensajes de error 400 de la API', async () => {
    http
      .expectOne((r) => r.url === url)
      .flush(
        { message: ['llegada no puede ser una fecha pasada'] },
        { status: 400, statusText: 'Bad Request' },
      );
    await fixture.whenStable();
    expect(texto('[data-testid="errores"]')).toContain('llegada no puede ser una fecha pasada');
    expect(html().querySelector('[data-testid="vacio"]')).toBeNull();
  });

  it('acepta un mensaje de error 400 en texto simple', async () => {
    http
      .expectOne((r) => r.url === url)
      .flush({ message: 'Filtro inválido' }, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();
    expect(texto('[data-testid="errores"]')).toContain('Filtro inválido');
  });

  it('avisa si el backend está apagado o falla', async () => {
    http.expectOne((r) => r.url === url).flush(null, { status: 0, statusText: 'Unknown Error' });
    await fixture.whenStable();
    expect(texto('[data-testid="errores"]')).toContain('No se pudo conectar con la API');

    html().querySelector<HTMLButtonElement>('button.secundario')!.click();
    http.expectOne((r) => r.url === url).flush(null, { status: 500, statusText: 'Error' });
    await fixture.whenStable();
    expect(texto('[data-testid="errores"]')).toContain('Ocurrió un error');
  });

  it('Limpiar borra los filtros y vuelve a mostrar todo', async () => {
    await responder(SEMILLA);
    escribir('huespedes', '4');
    html().querySelector<HTMLButtonElement>('button.secundario')!.click();

    const req = http.expectOne((r) => r.url === url);
    expect(req.request.params.keys()).toEqual([]);
    req.flush(SEMILLA);
    await fixture.whenStable();
    expect(html().querySelector<HTMLInputElement>('[formControlName="huespedes"]')!.value).toBe('');
  });
});
