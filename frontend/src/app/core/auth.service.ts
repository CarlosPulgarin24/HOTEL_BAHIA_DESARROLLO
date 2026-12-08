import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export type Rol = 'HUESPED' | 'RECEPCIONISTA' | 'ADMINISTRADOR';

export interface Usuario {
  id: number;
  email: string;
  nombre: string;
  rol: Rol;
}

/** Respuesta de POST /auth/login y /auth/registro. */
export interface Sesion {
  accessToken: string;
  usuario: Usuario;
}

const CLAVE = 'hotel-bahia.sesion';

/** RF-08: guarda la sesión (JWT + usuario) y la expone como señales. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly sesion = signal<Sesion | null>(leerSesion());

  readonly usuario = computed(() => this.sesion()?.usuario ?? null);
  readonly autenticado = computed(() => this.sesion() !== null);

  get token(): string | null {
    return this.sesion()?.accessToken ?? null;
  }

  login(email: string, password: string): Observable<Sesion> {
    return this.http
      .post<Sesion>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(tap((s) => this.guardar(s)));
  }

  registro(nombre: string, email: string, password: string): Observable<Sesion> {
    return this.http
      .post<Sesion>(`${environment.apiUrl}/auth/registro`, { nombre, email, password })
      .pipe(tap((s) => this.guardar(s)));
  }

  logout(): void {
    this.sesion.set(null);
    try {
      localStorage.removeItem(CLAVE);
    } catch {
      /* almacenamiento no disponible */
    }
  }

  tieneRol(...roles: Rol[]): boolean {
    const u = this.usuario();
    return !!u && roles.includes(u.rol);
  }

  private guardar(s: Sesion): void {
    this.sesion.set(s);
    try {
      localStorage.setItem(CLAVE, JSON.stringify(s));
    } catch {
      /* almacenamiento no disponible: la sesión dura hasta recargar */
    }
  }
}

function leerSesion(): Sesion | null {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? (JSON.parse(crudo) as Sesion) : null;
  } catch {
    return null;
  }
}
