import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/** Un tipo de habitación tal como lo devuelve GET /catalogo/tipos (RF-01). */
export interface TipoCatalogo {
  id: number;
  nombre: string;
  descripcion: string;
  capacidad: number;
  tarifaBase: number;
  amenidades: string[];
  imagenes: string[];
  habitacionesDisponibles: number;
}

/** Filtros del catálogo; los vacíos no se envían a la API. */
export interface FiltrosCatalogo {
  llegada?: string | null;
  salida?: string | null;
  huespedes?: number | null;
  tipoId?: number | null;
  precioMin?: number | null;
  precioMax?: number | null;
}

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly http = inject(HttpClient);

  buscar(filtros: FiltrosCatalogo = {}): Observable<TipoCatalogo[]> {
    let params = new HttpParams();
    for (const [clave, valor] of Object.entries(filtros)) {
      if (valor !== null && valor !== undefined && valor !== '') {
        params = params.set(clave, String(valor));
      }
    }
    return this.http.get<TipoCatalogo[]>(`${environment.apiUrl}/catalogo/tipos`, { params });
  }
}
