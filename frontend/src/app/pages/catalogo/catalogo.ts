import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogoService, FiltrosCatalogo, TipoCatalogo } from '../../core/catalogo.service';
import { hoyLocal, validarFiltros } from './filtros.validator';

const pesos = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

/** Mensajes de las reglas entre campos (validarFiltros). */
const MENSAJES: Record<string, string> = {
  fechasIncompletas: 'Indica la fecha de llegada y la de salida.',
  llegadaPasada: 'La llegada no puede ser una fecha pasada.',
  salidaAntesDeLlegada: 'La salida debe ser posterior a la llegada.',
  precioInvalido: 'El precio mínimo no puede ser mayor que el máximo.',
};

@Component({
  selector: 'app-catalogo',
  imports: [ReactiveFormsModule],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css',
})
export class Catalogo {
  private readonly catalogo = inject(CatalogoService);

  protected readonly hoy = hoyLocal();

  protected readonly form = new FormGroup(
    {
      llegada: new FormControl('', { nonNullable: true }),
      salida: new FormControl('', { nonNullable: true }),
      huespedes: new FormControl<number | null>(null, [Validators.min(1), Validators.max(20)]),
      tipoId: new FormControl<number | null>(null),
      precioMin: new FormControl<number | null>(null, Validators.min(0)),
      precioMax: new FormControl<number | null>(null, Validators.min(0)),
    },
    { validators: validarFiltros(this.hoy) },
  );

  /** Todos los tipos, para llenar la lista desplegable de "Tipo". */
  protected readonly tipos = signal<TipoCatalogo[]>([]);
  protected readonly resultados = signal<TipoCatalogo[]>([]);
  protected readonly cargando = signal(false);
  protected readonly errores = signal<string[]>([]);
  /** true cuando la última búsqueda incluía fechas (se muestran solo tipos con cupo). */
  protected readonly conFechas = signal(false);

  protected readonly sinResultados = computed(
    () => !this.cargando() && this.errores().length === 0 && this.resultados().length === 0,
  );

  constructor() {
    this.consultar({}, true);
  }

  protected buscar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.errores.set(this.erroresDelFormulario());
      return;
    }
    this.consultar(this.form.getRawValue());
  }

  protected limpiar(): void {
    this.form.reset();
    this.consultar({});
  }

  protected cop(valor: number): string {
    return pesos.format(valor);
  }

  private consultar(filtros: FiltrosCatalogo, llenarTipos = false): void {
    this.cargando.set(true);
    this.errores.set([]);
    this.conFechas.set(Boolean(filtros.llegada));
    this.catalogo.buscar(filtros).subscribe({
      next: (tipos) => {
        this.resultados.set(tipos);
        if (llenarTipos) this.tipos.set(tipos);
        this.cargando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.resultados.set([]);
        this.errores.set(this.erroresDeLaApi(e));
        this.cargando.set(false);
      },
    });
  }

  private erroresDelFormulario(): string[] {
    const errores = Object.keys(this.form.errors ?? {}).map((clave) => MENSAJES[clave]);
    const c = this.form.controls;
    if (c.huespedes.invalid) errores.push('Los huéspedes deben ser entre 1 y 20.');
    if (c.precioMin.invalid || c.precioMax.invalid) {
      errores.push('Los precios no pueden ser negativos.');
    }
    return errores;
  }

  private erroresDeLaApi(e: HttpErrorResponse): string[] {
    if (e.status === 400) {
      const mensaje = (e.error as { message?: string | string[] } | null)?.message;
      if (Array.isArray(mensaje)) return mensaje;
      if (mensaje) return [mensaje];
    }
    if (e.status === 0) return ['No se pudo conectar con la API. ¿Está encendido el backend?'];
    return ['Ocurrió un error al consultar el catálogo. Intenta de nuevo.'];
  }
}
