import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService, Sesion } from '../../core/auth.service';

/** RF-08: iniciar sesión o crear una cuenta de huésped. */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly modoRegistro = signal(false);
  protected readonly enviando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    nombre: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  cambiarModo(): void {
    this.modoRegistro.update((v) => !v);
    this.error.set(null);
  }

  enviar(): void {
    const { nombre, email, password } = this.form.getRawValue();
    if (this.form.invalid || (this.modoRegistro() && !nombre.trim())) {
      this.form.markAllAsTouched();
      this.error.set('Revisa los datos: email válido y contraseña de al menos 8 caracteres.');
      return;
    }
    this.enviando.set(true);
    this.error.set(null);
    const peticion: Observable<Sesion> = this.modoRegistro()
      ? this.auth.registro(nombre, email, password)
      : this.auth.login(email, password);

    peticion.subscribe({
      next: () => {
        const volver = this.route.snapshot.queryParamMap.get('volver') ?? '/';
        void this.router.navigateByUrl(volver);
      },
      error: (e: HttpErrorResponse) => {
        this.enviando.set(false);
        const msg = e.error?.message;
        this.error.set(
          e.status === 0
            ? 'No hay conexión con el servidor.'
            : Array.isArray(msg)
              ? msg.join('. ')
              : (msg ?? 'No se pudo iniciar sesión.'),
        );
      },
    });
  }
}
