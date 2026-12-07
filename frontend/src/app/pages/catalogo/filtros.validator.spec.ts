import { FormControl, FormGroup } from '@angular/forms';
import { hoyLocal, validarFiltros } from './filtros.validator';

describe('validarFiltros', () => {
  const HOY = '2026-12-06';
  const errores = (valores: Partial<Record<string, string | number | null>>) =>
    new FormGroup(
      {
        llegada: new FormControl(valores['llegada'] ?? ''),
        salida: new FormControl(valores['salida'] ?? ''),
        precioMin: new FormControl(valores['precioMin'] ?? null),
        precioMax: new FormControl(valores['precioMax'] ?? null),
      },
      { validators: validarFiltros(HOY) },
    ).errors;

  it('acepta el formulario vacío y un rango de fechas correcto', () => {
    expect(errores({})).toBeNull();
    expect(errores({ llegada: HOY, salida: '2026-12-08' })).toBeNull();
  });

  it('exige las dos fechas juntas', () => {
    expect(errores({ llegada: '2026-12-10' })).toEqual({ fechasIncompletas: true });
    expect(errores({ salida: '2026-12-10' })).toEqual({ fechasIncompletas: true });
  });

  it('rechaza una llegada pasada y una salida que no es posterior', () => {
    expect(errores({ llegada: '2026-12-01', salida: '2026-12-01' })).toEqual({
      llegadaPasada: true,
      salidaAntesDeLlegada: true,
    });
  });

  it('rechaza precio mínimo mayor que el máximo, pero acepta iguales', () => {
    expect(errores({ precioMin: 300, precioMax: 200 })).toEqual({ precioInvalido: true });
    expect(errores({ precioMin: 200, precioMax: 200 })).toBeNull();
  });
});

describe('hoyLocal', () => {
  it('devuelve la fecha con formato AAAA-MM-DD', () => {
    expect(hoyLocal(new Date(2026, 11, 6, 23, 30))).toBe('2026-12-06');
    expect(hoyLocal()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
