import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { InventarioService } from './inventario.service';

const URL = `${environment.apiUrl}/inventario`;
const TIPO_API = {
  id: 1,
  name: 'Suite',
  description: 'Vista al mar',
  capacity: 3,
  baseRate: '520000.00',
  amenities: ['Jacuzzi'],
  images: ['s.jpg'],
};
const HAB_API = {
  id: 7,
  number: '301',
  floor: 3,
  status: 'DISPONIBLE',
  roomTypeId: 1,
  roomType: TIPO_API,
};

describe('InventarioService', () => {
  let service: InventarioService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(InventarioService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('traduce los tipos de la API a los nombres del frontend', () => {
    let res: unknown;
    service.listarTipos().subscribe((t) => (res = t));
    http
      .expectOne(`${URL}/tipos`)
      .flush([TIPO_API, { ...TIPO_API, id: 2, amenities: null, images: null }]);
    expect(res).toEqual([
      {
        id: 1,
        nombre: 'Suite',
        descripcion: 'Vista al mar',
        capacidad: 3,
        tarifaBase: 520000,
        amenidades: ['Jacuzzi'],
        imagenes: ['s.jpg'],
      },
      expect.objectContaining({ id: 2, amenidades: [], imagenes: [] }),
    ]);
  });

  it('crea, actualiza y elimina tipos con los métodos HTTP correctos', () => {
    const datos = {
      nombre: 'Suite',
      descripcion: '',
      capacidad: 3,
      tarifaBase: 1,
      amenidades: [],
      imagenes: [],
    };
    service.crearTipo(datos).subscribe();
    const crear = http.expectOne(`${URL}/tipos`);
    expect(crear.request.method).toBe('POST');
    expect(crear.request.body).toEqual(datos);
    crear.flush(TIPO_API);

    service.actualizarTipo(1, { capacidad: 4 }).subscribe();
    const editar = http.expectOne(`${URL}/tipos/1`);
    expect(editar.request.method).toBe('PATCH');
    expect(editar.request.body).toEqual({ capacidad: 4 });
    editar.flush(TIPO_API);

    service.eliminarTipo(1).subscribe();
    const borrar = http.expectOne(`${URL}/tipos/1`);
    expect(borrar.request.method).toBe('DELETE');
    borrar.flush(null);
  });

  it('lista habitaciones con filtros y traduce sus campos', () => {
    let res: unknown;
    service.listarHabitaciones({ estado: 'OCUPADA', tipoId: 1 }).subscribe((h) => (res = h));
    const req = http.expectOne((r) => r.url === `${URL}/habitaciones`);
    expect(req.request.params.get('estado')).toBe('OCUPADA');
    expect(req.request.params.get('tipoId')).toBe('1');
    req.flush([HAB_API, { ...HAB_API, id: 8, roomType: null }]);
    expect(res).toEqual([
      { id: 7, numero: '301', piso: 3, estado: 'DISPONIBLE', tipoId: 1, tipoNombre: 'Suite' },
      expect.objectContaining({ id: 8, tipoNombre: '' }),
    ]);
  });

  it('sin filtros no envía parámetros', () => {
    service.listarHabitaciones().subscribe();
    const req = http.expectOne((r) => r.url === `${URL}/habitaciones`);
    expect(req.request.params.keys()).toEqual([]);
    req.flush([]);
  });

  it('crea, actualiza, cambia el estado y elimina habitaciones', () => {
    service
      .crearHabitacion({ numero: '401', piso: 4, tipoId: 1, estado: 'EN_LIMPIEZA' })
      .subscribe();
    const crear = http.expectOne(`${URL}/habitaciones`);
    expect(crear.request.method).toBe('POST');
    crear.flush(HAB_API);

    service.actualizarHabitacion(7, { numero: '302', piso: 3, tipoId: 1 }).subscribe();
    const editar = http.expectOne(`${URL}/habitaciones/7`);
    expect(editar.request.method).toBe('PATCH');
    editar.flush(HAB_API);

    service.cambiarEstado(7, 'EN_MANTENIMIENTO').subscribe();
    const estado = http.expectOne(`${URL}/habitaciones/7/estado`);
    expect(estado.request.method).toBe('PATCH');
    expect(estado.request.body).toEqual({ estado: 'EN_MANTENIMIENTO' });
    estado.flush(HAB_API);

    service.eliminarHabitacion(7).subscribe();
    const borrar = http.expectOne(`${URL}/habitaciones/7`);
    expect(borrar.request.method).toBe('DELETE');
    borrar.flush(null);
  });
});
