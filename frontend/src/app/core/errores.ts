import { HttpErrorResponse } from '@angular/common/http';

/**
 * Convierte un error HTTP de la API en mensajes para mostrar al usuario.
 * NestJS responde { message: string | string[] } en los errores 400, 404 y 409.
 */
export function mensajesDeError(e: HttpErrorResponse): string[] {
  if (e.status === 0) return ['No se pudo conectar con la API. ¿Está encendido el backend?'];
  if (e.status === 403) return ['No tienes permiso para hacer esta acción.'];
  const mensaje = (e.error as { message?: string | string[] } | null)?.message;
  if (Array.isArray(mensaje) && mensaje.length > 0) return mensaje;
  if (typeof mensaje === 'string' && mensaje) return [mensaje];
  return ['Ocurrió un error inesperado. Intenta de nuevo.'];
}
