import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Fecha de hoy (AAAA-MM-DD) en la zona horaria del navegador. */
export function hoyLocal(ahora: Date = new Date()): string {
  return ahora.toLocaleDateString('en-CA');
}

/**
 * Reglas entre campos del formulario del catálogo. Son las mismas que valida
 * la API (CatalogoService.validar en el backend), para avisar antes de enviar.
 */
export function validarFiltros(hoy: string): ValidatorFn {
  return (grupo: AbstractControl): ValidationErrors | null => {
    const { llegada, salida, precioMin, precioMax } = grupo.value as {
      llegada: string;
      salida: string;
      precioMin: number | null;
      precioMax: number | null;
    };
    const errores: ValidationErrors = {};

    if (Boolean(llegada) !== Boolean(salida)) {
      errores['fechasIncompletas'] = true;
    } else if (llegada && salida) {
      if (llegada < hoy) errores['llegadaPasada'] = true;
      if (salida <= llegada) errores['salidaAntesDeLlegada'] = true;
    }

    if (precioMin !== null && precioMax !== null && precioMin > precioMax) {
      errores['precioInvalido'] = true;
    }

    return Object.keys(errores).length > 0 ? errores : null;
  };
}
