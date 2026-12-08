import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { InventarioService } from '../../core/inventario.service';
import { Inventario } from './inventario';

describe('Inventario', () => {
  let fixture: ComponentFixture<Inventario>;
  let api: Record<string, ReturnType<typeof vi.fn>>;

  const html = () => fixture.nativeElement as HTMLElement;
  const pestana = (t: string) =>
    Array.from(html().querySelectorAll<HTMLButtonElement>('[role="tab"]')).find((b) =>
      b.textContent?.includes(t),
    )!;

  async function crear() {
    TestBed.configureTestingModule({
      imports: [Inventario],
      providers: [{ provide: InventarioService, useValue: api }],
    });
    fixture = TestBed.createComponent(Inventario);
    await fixture.whenStable();
  }

  beforeEach(() => {
    api = {
      listarTipos: vi.fn().mockReturnValue(of([{ id: 1, nombre: 'Suite', amenidades: [] }])),
      listarHabitaciones: vi.fn().mockReturnValue(of([])),
    };
  });

  it('abre en Habitaciones y permite pasar a Tipos', async () => {
    await crear();
    expect(api['listarTipos']).toHaveBeenCalledTimes(1);
    expect(html().querySelector('app-habitaciones-admin')).not.toBeNull();
    expect(pestana('Habitaciones').getAttribute('aria-selected')).toBe('true');

    pestana('Tipos').click();
    await fixture.whenStable();
    expect(html().querySelector('app-tipos-admin')).not.toBeNull();
    expect(html().querySelector('app-habitaciones-admin')).toBeNull();
    expect(html().textContent).toContain('Suite');
  });

  it('muestra el error si no se pudieron cargar los tipos', async () => {
    api['listarTipos'].mockReturnValue(throwError(() => new HttpErrorResponse({ status: 403 })));
    await crear();
    expect(html().querySelector('[role="alert"]')?.textContent).toContain('No tienes permiso');
  });
});
