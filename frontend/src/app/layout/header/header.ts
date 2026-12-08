import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** El enlace a Inventario solo se muestra al administrador. */
  protected readonly esAdmin = computed(() => this.auth.usuario()?.rol === 'ADMINISTRADOR');

  salir(): void {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
