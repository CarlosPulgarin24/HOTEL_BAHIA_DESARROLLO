import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { mensajesDeError } from '../../core/errores';
import {
  ESTADOS_HABITACION,
  EstadoHabitacion,
  Habitacion,
  InventarioService,
  NOMBRE_ESTADO,
  TipoHabitacion,
} from '../../core/inventario.service';

@Component({
  selector: 'app-habitaciones-admin',
  imports: [ReactiveFormsModule],
  templateUrl: './habitaciones-admin.html',
  styleUrl: './admin.css',
})
export class HabitacionesAdmin {
  private readonly inventario = inject(InventarioService);

  readonly tipos = input.required<TipoHabitacion[]>();

  protected readonly estados = ESTADOS_HABITACION;
  protected readonly nombreEstado = NOMBRE_ESTADO;

  protected readonly habitaciones = signal<Habitacion[]>([]);
  protected readonly cargando = signal(false);
  protected readonly errores = signal<string[]>([]);
  protected readonly aviso = signal('');
  /** null = formulario cerrado; 0 = creando; >0 = editando ese id. */
  protected readonly editando = signal<number | null>(null);

  /** Cuántas habitaciones hay en cada estado (con los filtros actuales). */
  protected readonly resumen = computed(() =>
    ESTADOS_HABITACION.map((estado) => ({
      estado,
      total: this.habitaciones().filter((h) => h.estado === estado).length,
    })),
  );

  protected readonly filtros = new FormGroup({
    estado: new FormControl<EstadoHabitacion | null>(null),
    tipoId: new FormControl<number | null>(null),
  });

  protected readonly form = new FormGroup({
    numero: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(10)],
    }),
    piso: new FormControl<number | null>(1, [Validators.required, Validators.min(0)]),
    tipoId: new FormControl<number | null>(null, Validators.required),
    estado: new FormControl<EstadoHabitacion>('DISPONIBLE', { nonNullable: true }),
  });

  constructor() {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.inventario.listarHabitaciones(this.filtros.getRawValue()).subscribe({
      next: (hs) => {
        this.habitaciones.set(hs);
        this.cargando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.cargando.set(false);
        this.errores.set(mensajesDeError(e));
      },
    });
  }

  protected nuevo(): void {
    this.form.reset({ numero: '', piso: 1, tipoId: null, estado: 'DISPONIBLE' });
    this.abrir(0);
  }

  protected editar(h: Habitacion): void {
    this.form.reset({ numero: h.numero, piso: h.piso, tipoId: h.tipoId, estado: h.estado });
    this.abrir(h.id);
  }

  protected cancelar(): void {
    this.editando.set(null);
    this.errores.set([]);
  }

  protected guardar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.errores.set(['Revisa los campos: número, piso (≥ 0) y tipo son obligatorios.']);
      return;
    }
    const v = this.form.getRawValue();
    const datos = { numero: v.numero.trim(), piso: v.piso!, tipoId: v.tipoId! };
    const id = this.editando();
    const peticion = id
      ? this.inventario.actualizarHabitacion(id, datos)
      : this.inventario.crearHabitacion({ ...datos, estado: v.estado });

    peticion.subscribe({
      next: (h) => {
        this.editando.set(null);
        this.aviso.set(
          id ? `Habitación ${h.numero} actualizada.` : `Habitación ${h.numero} creada.`,
        );
        this.cargar();
      },
      error: (e: HttpErrorResponse) => this.errores.set(mensajesDeError(e)),
    });
  }

  protected cambiarEstado(h: Habitacion, evento: Event): void {
    const estado = (evento.target as HTMLSelectElement).value as EstadoHabitacion;
    this.errores.set([]);
    this.inventario.cambiarEstado(h.id, estado).subscribe({
      next: (actualizada) => {
        this.habitaciones.update((hs) =>
          hs.map((x) => (x.id === h.id ? { ...x, estado: actualizada.estado } : x)),
        );
        this.aviso.set(
          `Habitación ${h.numero}: ahora está ${NOMBRE_ESTADO[actualizada.estado].toLowerCase()}.`,
        );
      },
      error: (e: HttpErrorResponse) => {
        this.errores.set(mensajesDeError(e));
        // Vuelve a mostrar el estado real en la lista desplegable
        (evento.target as HTMLSelectElement).value = h.estado;
      },
    });
  }

  protected eliminar(h: Habitacion): void {
    if (!confirm(`¿Eliminar la habitación ${h.numero}? Esta acción no se puede deshacer.`)) return;
    this.errores.set([]);
    this.inventario.eliminarHabitacion(h.id).subscribe({
      next: () => {
        this.aviso.set(`Habitación ${h.numero} eliminada.`);
        this.cargar();
      },
      error: (e: HttpErrorResponse) => {
        this.aviso.set('');
        this.errores.set(mensajesDeError(e));
      },
    });
  }

  private abrir(id: number): void {
    this.editando.set(id);
    this.errores.set([]);
    this.aviso.set('');
  }
}
