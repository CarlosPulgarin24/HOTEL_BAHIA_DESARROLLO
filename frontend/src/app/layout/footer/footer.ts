import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of } from 'rxjs';
import { ApiVersion, ApiVersionService } from '../../core/api-version.service';
import { buildInfo } from '../../core/build-info';

type EstadoApi = { estado: 'cargando' } | { estado: 'error' } | ({ estado: 'ok' } & ApiVersion);

@Component({
  selector: 'app-footer',
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  protected readonly web = buildInfo;

  protected readonly api = toSignal(
    inject(ApiVersionService)
      .obtener()
      .pipe(
        map((v): EstadoApi => ({ estado: 'ok', ...v })),
        catchError(() => of<EstadoApi>({ estado: 'error' })),
      ),
    { initialValue: { estado: 'cargando' } as EstadoApi },
  );

  /** Muestra solo los 7 primeros caracteres del commit, como GitHub. */
  protected corto(commit: string): string {
    return commit.slice(0, 7);
  }
}
