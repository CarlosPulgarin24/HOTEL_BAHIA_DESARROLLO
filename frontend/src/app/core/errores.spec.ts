import { HttpErrorResponse } from '@angular/common/http';
import { mensajesDeError } from './errores';

const err = (status: number, error: unknown = null) => new HttpErrorResponse({ status, error });

describe('mensajesDeError', () => {
  it('traduce los casos sin mensaje de la API', () => {
    expect(mensajesDeError(err(0))[0]).toContain('No se pudo conectar');
    expect(mensajesDeError(err(403))[0]).toContain('No tienes permiso');
    expect(mensajesDeError(err(500))[0]).toContain('error inesperado');
    expect(mensajesDeError(err(400, { message: [] }))[0]).toContain('error inesperado');
  });

  it('devuelve los mensajes de NestJS en lista o en texto', () => {
    expect(mensajesDeError(err(400, { message: ['a', 'b'] }))).toEqual(['a', 'b']);
    expect(mensajesDeError(err(409, { message: 'Ya existe' }))).toEqual(['Ya existe']);
  });
});
