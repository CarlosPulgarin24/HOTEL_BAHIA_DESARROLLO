import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { mensajesDeError } from '../../core/errores';
import { InventarioService, TipoHabitacion } from '../../core/inventario.service';
import { HabitacionesAdmin } from './habitaciones-admin';
import { TiposAdmin } from './tipos-admin';

/** RF-04: pantalla de administración del inventario (solo Administrador). */
@Component({
  selector: 'app-inventario',
  imports: [TiposAdmin, HabitacionesAdmin],
  templateUrl: './inventario.html',
  styleUrl: './inventario.css',
})
export class Inventario {
  private readonly inventario = inject(InventarioService);

  protected readonly pestana = signal<'habitaciones' | 'tipos'>('habitaciones');
  /** Tipos compartidos por las dos secciones (la de habitaciones los usa en sus listas). */
  protected readonly tipos = signal<TipoHabitacion[]>([]);
  protected readonly errores = signal<string[]>([]);

  constructor() {
    this.cargarTipos();
  }

  protected cargarTipos(): void {
    this.inventario.listarTipos().subscribe({
      next: (tipos) => {
        this.tipos.set(tipos);
        this.errores.set([]);
      },
      error: (e: HttpErrorResponse) => this.errores.set(mensajesDeError(e)),
    });
  }
}
