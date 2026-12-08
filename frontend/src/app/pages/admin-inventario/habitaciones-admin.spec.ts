import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Habitacion, InventarioService, TipoHabitacion } from '../../core/inventario.service';
import { HabitacionesAdmin } from './habitaciones-admin';

const TIPOS = [
  { id: 1, nombre: 'Sencilla' },
  { id: 2, nombre: 'Doble' },
] as TipoHabitacion[];
const H101: Habitacion = {
  id: 1,
  numero: '101',
  piso: 1,
  estado: 'DISPONIBLE',
  tipoId: 1,
  tipoNombre: 'Sencilla',
};
const H201: Habitacion = {
  id: 2,
  numero: '201',
  piso: 2,
  estado: 'EN_MANTENIMIENTO',
  tipoId: 2,
  tipoNombre: 'Doble',
};

const error409 = (message: string) =>
  throwError(() => new HttpErrorResponse({ status: 409, error: { message } }));

describe('HabitacionesAdmin', () => {
  let fixture: ComponentFixture<HabitacionesAdmin>;
  let api: Record<string, ReturnType<typeof vi.fn>>;

  const html = () => fixture.nativeElement as HTMLElement;
  const texto = () => html().textContent ?? '';
  const filas = () => html().querySelectorAll('[data-testid="fila-habitacion"]');
  const boton = (t: string, raiz: ParentNode = html()) =>
    Array.from(raiz.querySelectorAll('button')).find((b) => b.textContent?.includes(t))!;
  const control = <T extends HTMLElement>(n: string, raiz: ParentNode = html()) =>
    raiz.querySelector<T>(`[formControlName="${n}"]`)!;
  const escribir = (n: string, v: string) => {
    const el = control<HTMLInputElement>(n, html().querySelector('.formulario')!);
    el.value = v;
    el.dispatchEvent(new Event('input'));
  };
  const elegir = (sel: HTMLSelectElement, indice: number) => {
    sel.selectedIndex = indice;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const listo = () => fixture.whenStable();

  beforeEach(async () => {
    api = {
      listarHabitaciones: vi.fn().mockReturnValue(of([H101, H201])),
      crearHabitacion: vi.fn(),
      actualizarHabitacion: vi.fn(),
      cambiarEstado: vi.fn(),
      eliminarHabitacion: vi.fn(),
    };
    TestBed.configureTestingModule({
      imports: [HabitacionesAdmin],
      providers: [{ provide: InventarioService, useValue: api }],
    });
    fixture = TestBed.createComponent(HabitacionesAdmin);
    fixture.componentRef.setInput('tipos', TIPOS);
    await listo();
  });

  afterEach(() => vi.restoreAllMocks());

  it('lista las habitaciones y resume cuántas hay por estado', () => {
    expect(api['listarHabitaciones']).toHaveBeenCalledWith({ estado: null, tipoId: null });
    expect(filas()).toHaveLength(2);
    expect(filas()[0].textContent).toContain('101');
    expect(filas()[0].textContent).toContain('Sencilla');
    const resumen = html()
      .querySelector('[data-testid="resumen"]')!
      .textContent!.replace(/\s+/g, ' ');
    expect(resumen).toContain('Disponible: 1');
    expect(resumen).toContain('En mantenimiento: 1');
    expect(resumen).toContain('Ocupada: 0');
  });

  it('vuelve a consultar al cambiar un filtro', async () => {
    api['listarHabitaciones'].mockReturnValue(of([H201]));
    const filtros = html().querySelector('.filtros')!;
    elegir(control<HTMLSelectElement>('estado', filtros), 4); // Todos, Disponible, Ocupada, En limpieza, En mantenimiento
    await listo();
    expect(api['listarHabitaciones']).toHaveBeenLastCalledWith({
      estado: 'EN_MANTENIMIENTO',
      tipoId: null,
    });
    expect(filas()).toHaveLength(1);
  });

  it('cambia el estado de una habitación desde la tabla', async () => {
    api['cambiarEstado'].mockReturnValue(of({ ...H101, estado: 'EN_LIMPIEZA' }));
    const select = filas()[0].querySelector('select')!;
    select.value = 'EN_LIMPIEZA';
    select.dispatchEvent(new Event('change'));
    await listo();
    expect(api['cambiarEstado']).toHaveBeenCalledWith(1, 'EN_LIMPIEZA');
    expect(texto()).toContain('Habitación 101: ahora está en limpieza.');
    expect(html().querySelector('[data-testid="resumen"]')!.textContent).toMatch(
      /En limpieza:\s*1/,
    );
  });

  it('si falla el cambio de estado, deja el estado anterior y muestra el error', async () => {
    api['cambiarEstado'].mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 403, error: null })),
    );
    const select = filas()[0].querySelector('select')!;
    select.value = 'OCUPADA';
    select.dispatchEvent(new Event('change'));
    await listo();
    expect(select.value).toBe('DISPONIBLE');
    expect(texto()).toContain('No tienes permiso');
  });

  it('crea una habitación con su estado inicial', async () => {
    api['crearHabitacion'].mockReturnValue(of({ ...H101, id: 9, numero: '107' }));
    boton('Nueva habitación').click();
    await listo();
    const form = html().querySelector('.formulario')!;
    escribir('numero', ' 107 ');
    elegir(control<HTMLSelectElement>('tipoId', form), 1);
    elegir(control<HTMLSelectElement>('estado', form), 1); // Disponible, Ocupada, ...
    boton('Guardar', form).click();
    await listo();
    expect(api['crearHabitacion']).toHaveBeenCalledWith({
      numero: '107',
      piso: 1,
      tipoId: 1,
      estado: 'OCUPADA',
    });
    expect(texto()).toContain('Habitación 107 creada.');
    expect(api['listarHabitaciones']).toHaveBeenCalledTimes(2);
  });

  it('valida el formulario antes de enviarlo', async () => {
    boton('Nueva habitación').click();
    await listo();
    boton('Guardar', html().querySelector('.formulario')!).click();
    await listo();
    expect(api['crearHabitacion']).not.toHaveBeenCalled();
    expect(texto()).toContain('Revisa los campos');
  });

  it('edita una habitación sin mostrar el estado inicial', async () => {
    api['actualizarHabitacion'].mockReturnValue(of({ ...H101, numero: '102' }));
    boton('Editar', filas()[0]).click();
    await listo();
    const form = html().querySelector('.formulario')!;
    expect(control<HTMLInputElement>('numero', form).value).toBe('101');
    expect(control('estado', form)).toBeNull();
    escribir('numero', '102');
    boton('Guardar', form).click();
    await listo();
    expect(api['actualizarHabitacion']).toHaveBeenCalledWith(1, {
      numero: '102',
      piso: 1,
      tipoId: 1,
    });
    expect(texto()).toContain('Habitación 102 actualizada.');
  });

  it('muestra el error si el número ya existe y permite cancelar', async () => {
    api['crearHabitacion'].mockReturnValue(error409('Ya existe la habitación 101'));
    boton('Nueva habitación').click();
    await listo();
    const form = html().querySelector('.formulario')!;
    escribir('numero', '101');
    elegir(control<HTMLSelectElement>('tipoId', form), 1);
    boton('Guardar', form).click();
    await listo();
    expect(texto()).toContain('Ya existe la habitación 101');

    boton('Cancelar').click();
    await listo();
    expect(html().querySelector('.formulario')).toBeNull();
  });

  it('elimina solo si el usuario confirma', async () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    boton('Eliminar', filas()[1]).click();
    expect(api['eliminarHabitacion']).not.toHaveBeenCalled();

    confirmar.mockReturnValue(true);
    api['eliminarHabitacion'].mockReturnValue(of(undefined));
    boton('Eliminar', filas()[1]).click();
    await listo();
    expect(api['eliminarHabitacion']).toHaveBeenCalledWith(2);
    expect(texto()).toContain('Habitación 201 eliminada.');
  });

  it('muestra el error si no se puede eliminar', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    api['eliminarHabitacion'].mockReturnValue(error409('La habitación tiene registros asociados'));
    boton('Eliminar', filas()[0]).click();
    await listo();
    expect(texto()).toContain('registros asociados');
  });

  it('avisa si no se pudo cargar la lista', async () => {
    api['listarHabitaciones'].mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 0 })),
    );
    elegir(control<HTMLSelectElement>('tipoId', html().querySelector('.filtros')!), 2);
    await listo();
    expect(texto()).toContain('No se pudo conectar');
  });

  it('muestra un mensaje cuando ninguna habitación cumple los filtros', async () => {
    api['listarHabitaciones'].mockReturnValue(of([]));
    elegir(control<HTMLSelectElement>('tipoId', html().querySelector('.filtros')!), 1);
    await listo();
    expect(texto()).toContain('No hay habitaciones con estos filtros');
  });
});
