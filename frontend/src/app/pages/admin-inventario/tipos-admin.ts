import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { mensajesDeError } from '../../core/errores';
import { DatosTipo, InventarioService, TipoHabitacion } from '../../core/inventario.service';

const pesos = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

/** Convierte "Wi-Fi, TV" o una URL por línea en una lista sin vacíos. */
export function aLista(texto: string): string[] {
  return texto
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

@Component({
  selector: 'app-tipos-admin',
  imports: [ReactiveFormsModule],
  templateUrl: './tipos-admin.html',
  styleUrl: './admin.css',
})
export class TiposAdmin {
  private readonly inventario = inject(InventarioService);

  readonly tipos = input.required<TipoHabitacion[]>();
  /** Avisa a la página que debe recargar los tipos. */
  readonly cambiaron = output<void>();

  /** null = formulario cerrado; 0 = creando; >0 = editando ese id. */
  protected readonly editando = signal<number | null>(null);
  protected readonly errores = signal<string[]>([]);
  protected readonly aviso = signal('');
  protected readonly guardando = signal(false);

  protected readonly form = new FormGroup({
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(60)],
    }),
    descripcion: new FormControl('', { nonNullable: true }),
    capacidad: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    tarifaBase: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    amenidades: new FormControl('', { nonNullable: true }),
    imagenes: new FormControl('', { nonNullable: true }),
  });

  protected cop(valor: number): string {
    return pesos.format(valor);
  }

  protected nuevo(): void {
    this.form.reset();
    this.abrir(0);
  }

  protected editar(t: TipoHabitacion): void {
    this.form.setValue({
      nombre: t.nombre,
      descripcion: t.descripcion,
      capacidad: t.capacidad,
      tarifaBase: t.tarifaBase,
      amenidades: t.amenidades.join(', '),
      imagenes: t.imagenes.join('\n'),
    });
    this.abrir(t.id);
  }

  protected cancelar(): void {
    this.editando.set(null);
    this.errores.set([]);
  }

  protected guardar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.errores.set([
        'Revisa los campos: nombre, capacidad (≥ 1) y tarifa (≥ 0) son obligatorios.',
      ]);
      return;
    }
    const v = this.form.getRawValue();
    const datos: DatosTipo = {
      nombre: v.nombre.trim(),
      descripcion: v.descripcion.trim(),
      capacidad: v.capacidad!,
      tarifaBase: v.tarifaBase!,
      amenidades: aLista(v.amenidades),
      imagenes: aLista(v.imagenes),
    };
    const id = this.editando();
    const peticion = id
      ? this.inventario.actualizarTipo(id, datos)
      : this.inventario.crearTipo(datos);

    this.guardando.set(true);
    peticion.subscribe({
      next: (t) => {
        this.guardando.set(false);
        this.editando.set(null);
        this.aviso.set(id ? `Tipo "${t.nombre}" actualizado.` : `Tipo "${t.nombre}" creado.`);
        this.cambiaron.emit();
      },
      error: (e: HttpErrorResponse) => {
        this.guardando.set(false);
        this.errores.set(mensajesDeError(e));
      },
    });
  }

  protected eliminar(t: TipoHabitacion): void {
    if (!confirm(`¿Eliminar el tipo "${t.nombre}"? Esta acción no se puede deshacer.`)) return;
    this.errores.set([]);
    this.inventario.eliminarTipo(t.id).subscribe({
      next: () => {
        this.aviso.set(`Tipo "${t.nombre}" eliminado.`);
        this.cambiaron.emit();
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
