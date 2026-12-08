import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { InventarioService, TipoHabitacion } from '../../core/inventario.service';
import { TiposAdmin, aLista } from './tipos-admin';

const SENCILLA: TipoHabitacion = {
  id: 1,
  nombre: 'Sencilla',
  descripcion: 'Jardín',
  capacidad: 2,
  tarifaBase: 180000,
  amenidades: ['Wi-Fi', 'TV'],
  imagenes: ['a.jpg', 'b.jpg'],
};

describe('TiposAdmin', () => {
  let fixture: ComponentFixture<TiposAdmin>;
  let api: {
    crearTipo: ReturnType<typeof vi.fn>;
    actualizarTipo: ReturnType<typeof vi.fn>;
    eliminarTipo: ReturnType<typeof vi.fn>;
  };
  let cambiaron: ReturnType<typeof vi.fn<() => void>>;

  const html = () => fixture.nativeElement as HTMLElement;
  const texto = () => html().textContent ?? '';
  const boton = (t: string) =>
    Array.from(html().querySelectorAll('button')).find((b) => b.textContent?.includes(t))!;
  const campo = (n: string) => html().querySelector<HTMLInputElement>(`[formControlName="${n}"]`)!;
  const escribir = (n: string, v: string) => {
    campo(n).value = v;
    campo(n).dispatchEvent(new Event('input'));
  };
  const listo = () => fixture.whenStable();

  beforeEach(async () => {
    api = {
      crearTipo: vi.fn(),
      actualizarTipo: vi.fn(),
      eliminarTipo: vi.fn(),
    };
    TestBed.configureTestingModule({
      imports: [TiposAdmin],
      providers: [{ provide: InventarioService, useValue: api }],
    });
    fixture = TestBed.createComponent(TiposAdmin);
    fixture.componentRef.setInput('tipos', [SENCILLA]);
    cambiaron = vi.fn<() => void>();
    fixture.componentInstance.cambiaron.subscribe(cambiaron);
    await listo();
  });

  afterEach(() => vi.restoreAllMocks());

  it('lista los tipos con su tarifa en pesos', () => {
    const filas = html().querySelectorAll('[data-testid="fila-tipo"]');
    expect(filas).toHaveLength(1);
    expect(filas[0].textContent).toContain('Sencilla');
    expect(filas[0].textContent?.replace(/\s/g, ' ')).toMatch(/\$ ?180\.000/);
    expect(filas[0].textContent).toContain('Wi-Fi, TV');
  });

  it('crea un tipo nuevo y avisa a la página', async () => {
    api.crearTipo.mockReturnValue(of({ ...SENCILLA, id: 9, nombre: 'Familiar' }));
    boton('Nuevo tipo').click();
    await listo();
    escribir('nombre', '  Familiar ');
    escribir('capacidad', '5');
    escribir('tarifaBase', '350000');
    escribir('amenidades', 'Wi-Fi, , Cocina');
    escribir('imagenes', 'x.jpg\n\ny.jpg');
    boton('Guardar').click();
    await listo();

    expect(api.crearTipo).toHaveBeenCalledWith({
      nombre: 'Familiar',
      descripcion: '',
      capacidad: 5,
      tarifaBase: 350000,
      amenidades: ['Wi-Fi', 'Cocina'],
      imagenes: ['x.jpg', 'y.jpg'],
    });
    expect(cambiaron).toHaveBeenCalled();
    expect(texto()).toContain('Tipo "Familiar" creado.');
    expect(html().querySelector('form')).toBeNull();
  });

  it('no envía el formulario si faltan campos obligatorios', async () => {
    boton('Nuevo tipo').click();
    await listo();
    boton('Guardar').click();
    await listo();
    expect(api.crearTipo).not.toHaveBeenCalled();
    expect(texto()).toContain('Revisa los campos');
  });

  it('edita un tipo con sus datos precargados', async () => {
    api.actualizarTipo.mockReturnValue(of({ ...SENCILLA, capacidad: 3 }));
    boton('Editar').click();
    await listo();
    expect(campo('nombre').value).toBe('Sencilla');
    expect(campo('amenidades').value).toBe('Wi-Fi, TV');
    expect(campo('imagenes').value).toBe('a.jpg\nb.jpg');

    escribir('capacidad', '3');
    boton('Guardar').click();
    await listo();
    expect(api.actualizarTipo).toHaveBeenCalledWith(1, expect.objectContaining({ capacidad: 3 }));
    expect(texto()).toContain('actualizado');
  });

  it('muestra el error de la API (por ejemplo, nombre repetido)', async () => {
    api.crearTipo.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 409,
            error: { message: 'Ya existe un tipo con ese nombre' },
          }),
      ),
    );
    boton('Nuevo tipo').click();
    await listo();
    escribir('nombre', 'Sencilla');
    escribir('capacidad', '2');
    escribir('tarifaBase', '1');
    boton('Guardar').click();
    await listo();
    expect(texto()).toContain('Ya existe un tipo con ese nombre');
    expect(html().querySelector('form')).not.toBeNull();

    boton('Cancelar').click();
    await listo();
    expect(html().querySelector('form')).toBeNull();
    expect(html().querySelector('[data-testid="errores"]')).toBeNull();
  });

  it('elimina solo si el usuario confirma', async () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    boton('Eliminar').click();
    expect(api.eliminarTipo).not.toHaveBeenCalled();

    confirmar.mockReturnValue(true);
    api.eliminarTipo.mockReturnValue(of(undefined));
    boton('Eliminar').click();
    await listo();
    expect(api.eliminarTipo).toHaveBeenCalledWith(1);
    expect(cambiaron).toHaveBeenCalled();
    expect(texto()).toContain('eliminado');
  });

  it('explica por qué no se pudo eliminar', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    api.eliminarTipo.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 409,
            error: { message: 'No se puede eliminar un tipo que tiene habitaciones' },
          }),
      ),
    );
    boton('Eliminar').click();
    await listo();
    expect(texto()).toContain('tiene habitaciones');
    expect(cambiaron).not.toHaveBeenCalled();
  });

  it('muestra un mensaje cuando no hay tipos', async () => {
    fixture.componentRef.setInput('tipos', []);
    await listo();
    expect(texto()).toContain('No hay tipos registrados');
  });
});

describe('aLista', () => {
  it('separa por comas o saltos de línea y quita vacíos', () => {
    expect(aLista(' a, b ,,\nc \n')).toEqual(['a', 'b', 'c']);
    expect(aLista('')).toEqual([]);
  });
});
