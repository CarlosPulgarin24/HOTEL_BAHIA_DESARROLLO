import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';

export const ESTADOS_HABITACION = [
  'DISPONIBLE',
  'OCUPADA',
  'EN_LIMPIEZA',
  'EN_MANTENIMIENTO',
] as const;
export type EstadoHabitacion = (typeof ESTADOS_HABITACION)[number];

/** Texto para mostrar de cada estado. */
export const NOMBRE_ESTADO: Record<EstadoHabitacion, string> = {
  DISPONIBLE: 'Disponible',
  OCUPADA: 'Ocupada',
  EN_LIMPIEZA: 'En limpieza',
  EN_MANTENIMIENTO: 'En mantenimiento',
};

export interface TipoHabitacion {
  id: number;
  nombre: string;
  descripcion: string;
  capacidad: number;
  tarifaBase: number;
  amenidades: string[];
  imagenes: string[];
}

export interface Habitacion {
  id: number;
  numero: string;
  piso: number;
  estado: EstadoHabitacion;
  tipoId: number;
  tipoNombre: string;
}

/** Cuerpo de POST/PATCH /inventario/tipos (los nombres que espera la API). */
export type DatosTipo = Omit<TipoHabitacion, 'id'>;

/** Cuerpo de POST/PATCH /inventario/habitaciones. */
export interface DatosHabitacion {
  numero: string;
  piso: number;
  tipoId: number;
  estado?: EstadoHabitacion;
}

// Forma en que la API devuelve las entidades (columnas de la base de datos)
interface TipoApi {
  id: number;
  name: string;
  description: string;
  capacity: number;
  baseRate: number | string;
  amenities: string[];
  images: string[];
}

interface HabitacionApi {
  id: number;
  number: string;
  floor: number;
  status: EstadoHabitacion;
  roomTypeId: number;
  roomType?: TipoApi | null;
}

function aTipo(t: TipoApi): TipoHabitacion {
  return {
    id: t.id,
    nombre: t.name,
    descripcion: t.description,
    capacidad: t.capacity,
    tarifaBase: Number(t.baseRate),
    amenidades: t.amenities ?? [],
    imagenes: t.images ?? [],
  };
}

function aHabitacion(h: HabitacionApi): Habitacion {
  return {
    id: h.id,
    numero: h.number,
    piso: h.floor,
    estado: h.status,
    tipoId: h.roomTypeId,
    tipoNombre: h.roomType?.name ?? '',
  };
}

/** RF-04: administración del inventario (solo rol ADMINISTRADOR). */
@Injectable({ providedIn: 'root' })
export class InventarioService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/inventario`;

  // ----- Tipos -----
  listarTipos(): Observable<TipoHabitacion[]> {
    return this.http.get<TipoApi[]>(`${this.url}/tipos`).pipe(map((ts) => ts.map(aTipo)));
  }

  crearTipo(datos: DatosTipo): Observable<TipoHabitacion> {
    return this.http.post<TipoApi>(`${this.url}/tipos`, datos).pipe(map(aTipo));
  }

  actualizarTipo(id: number, datos: Partial<DatosTipo>): Observable<TipoHabitacion> {
    return this.http.patch<TipoApi>(`${this.url}/tipos/${id}`, datos).pipe(map(aTipo));
  }

  eliminarTipo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/tipos/${id}`);
  }

  // ----- Habitaciones -----
  listarHabitaciones(
    filtros: { estado?: EstadoHabitacion | null; tipoId?: number | null } = {},
  ): Observable<Habitacion[]> {
    let params = new HttpParams();
    if (filtros.estado) params = params.set('estado', filtros.estado);
    if (filtros.tipoId) params = params.set('tipoId', filtros.tipoId);
    return this.http
      .get<HabitacionApi[]>(`${this.url}/habitaciones`, { params })
      .pipe(map((hs) => hs.map(aHabitacion)));
  }

  crearHabitacion(datos: DatosHabitacion): Observable<Habitacion> {
    return this.http.post<HabitacionApi>(`${this.url}/habitaciones`, datos).pipe(map(aHabitacion));
  }

  actualizarHabitacion(id: number, datos: Omit<DatosHabitacion, 'estado'>): Observable<Habitacion> {
    return this.http
      .patch<HabitacionApi>(`${this.url}/habitaciones/${id}`, datos)
      .pipe(map(aHabitacion));
  }

  cambiarEstado(id: number, estado: EstadoHabitacion): Observable<Habitacion> {
    return this.http
      .patch<HabitacionApi>(`${this.url}/habitaciones/${id}/estado`, { estado })
      .pipe(map(aHabitacion));
  }

  eliminarHabitacion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/habitaciones/${id}`);
  }
}
