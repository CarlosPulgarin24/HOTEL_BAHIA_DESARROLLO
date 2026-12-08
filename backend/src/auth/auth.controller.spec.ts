import { AuthController } from './auth.controller.js';
import { jwtSecret } from './auth.module.js';
import type { AuthService } from './auth.service.js';

describe('AuthController', () => {
  const s = { login: vi.fn().mockResolvedValue('sesion'), registro: vi.fn().mockResolvedValue('nueva') };
  const c = new AuthController(s as unknown as AuthService);

  it('login y registro delegan al servicio', async () => {
    await expect(c.login({ email: 'a@b.com', password: 'x' })).resolves.toBe('sesion');
    await expect(c.registro({ email: 'a@b.com', password: '12345678', nombre: 'A' })).resolves.toBe('nueva');
  });

  it('perfil devuelve los datos del token', () => {
    expect(c.perfil({ sub: 3, email: 'r@h.com', nombre: 'Rec', rol: 'RECEPCIONISTA' })).toEqual({
      id: 3,
      email: 'r@h.com',
      nombre: 'Rec',
      rol: 'RECEPCIONISTA',
    });
  });
});

describe('jwtSecret', () => {
  const original = process.env.JWT_SECRET;
  afterEach(() => {
    process.env.JWT_SECRET = original;
  });

  it('lee JWT_SECRET del entorno', () => {
    process.env.JWT_SECRET = 'abc';
    expect(jwtSecret()).toBe('abc');
  });

  it('falla si no está definido (nunca hay secreto por defecto)', () => {
    delete process.env.JWT_SECRET;
    expect(() => jwtSecret()).toThrow('JWT_SECRET');
  });
});
