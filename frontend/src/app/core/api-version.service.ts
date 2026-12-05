import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/** Respuesta de GET /version del backend. */
export interface ApiVersion {
  version: string;
  commit: string;
}

@Injectable({ providedIn: 'root' })
export class ApiVersionService {
  private readonly http = inject(HttpClient);

  obtener(): Observable<ApiVersion> {
    return this.http.get<ApiVersion>(`${environment.apiUrl}/version`);
  }
}
