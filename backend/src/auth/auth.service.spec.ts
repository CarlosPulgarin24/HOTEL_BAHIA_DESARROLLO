import { ConflictException, UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import type { Repository } from 'typeorm';
import { AuthService } from './auth.service.js';
import type { User } from './entities/user.entity.js';

describe('AuthService', () => {
  const jwt = { signAsync: vi.fn().mockResolvedValue('token.jwt') };
  let repo: {
    findOne: ReturnType<typeof vi.fn>;
    existsBy: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
  };
  let s: AuthService;
  const hash = bcrypt.hashSync('Clave123*', 4);
  const admin = { id: 1, email: 'admin@hotelbahia.com', fullName: 'Admin', role: 'ADMINISTRADOR', passwordHash: hash };

  beforeEach(() => {
    repo = {
      findOne: vi.fn(),
      existsBy: vi.fn(),
      create: vi.fn((x: object) => x),
      save: vi.fn(async (x: object) => ({ id: 9, ...x })),
    };
    s = new AuthService(repo as unknown as Repository<User>, jwt as unknown as JwtService);
  });

  it('login correcto devuelve token y datos sin la contraseña', async () => {
    repo.findOne.mockResolvedValue(admin);
    const r = await s.login({ email: ' ADMIN@hotelbahia.com ', password: 'Clave123*' });
    expect(repo.findOne).toHaveBeenCalledWith(expect.objectContaining({ where: { email: 'admin@hotelbahia.com' } }));
    expect(r).toEqual({
      accessToken: 'token.jwt',
      usuario: { id: 1, email: 'admin@hotelbahia.com', nombre: 'Admin', rol: 'ADMINISTRADOR' },
    });
    expect(jwt.signAsync).toHaveBeenCalledWith({ sub: 1, email: admin.email, rol: 'ADMINISTRADOR', nombre: 'Admin' });
  });

  it('contraseña incorrecta responde 401', async () => {
    repo.findOne.mockResolvedValue(admin);
    await expect(s.login({ email: admin.email, password: 'otra' })).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('email inexistente responde 401 con el mismo mensaje', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(s.login({ email: 'nadie@x.com', password: 'x' })).rejects.toThrow('Email o contraseña incorrectos');
  });

  it('registro crea un HUESPED con la contraseña cifrada', async () => {
    repo.existsBy.mockResolvedValue(false);
    const r = await s.registro({ email: 'Ana@Correo.com', password: 'Segura123', nombre: ' Ana ' });
    const guardado = repo.save.mock.calls[0][0] as { passwordHash: string; role: string; email: string };
    expect(guardado.role).toBe('HUESPED');
    expect(guardado.email).toBe('ana@correo.com');
    expect(guardado.passwordHash).not.toBe('Segura123');
    expect(bcrypt.compareSync('Segura123', guardado.passwordHash)).toBe(true);
    expect(r.usuario).toMatchObject({ id: 9, nombre: 'Ana', rol: 'HUESPED' });
  });

  it('registro con email repetido responde 409', async () => {
    repo.existsBy.mockResolvedValue(true);
    await expect(s.registro({ email: 'a@b.com', password: '12345678', nombre: 'A' })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
