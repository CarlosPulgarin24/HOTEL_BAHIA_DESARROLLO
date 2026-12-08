import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import type { Repository } from 'typeorm';
import type { UsuarioToken } from './decorators.js';
import type { LoginDto, RegistroDto } from './dto/auth.dto.js';
import { User } from './entities/user.entity.js';

/** Hash de relleno: si el email no existe igual se compara, para no revelar qué emails existen. */
const HASH_RELLENO = bcrypt.hashSync('relleno-sin-uso', 10);

export interface Sesion {
  accessToken: string;
  usuario: { id: number; email: string; nombre: string; rol: User['role'] };
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly usuarios: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<Sesion> {
    const email = dto.email.trim().toLowerCase();
    const u = await this.usuarios.findOne({
      where: { email },
      select: { id: true, email: true, fullName: true, role: true, passwordHash: true },
    });
    const ok = await bcrypt.compare(dto.password, u?.passwordHash ?? HASH_RELLENO);
    if (!u || !ok) throw new UnauthorizedException('Email o contraseña incorrectos');
    return this.crearSesion(u);
  }

  async registro(dto: RegistroDto): Promise<Sesion> {
    const email = dto.email.trim().toLowerCase();
    if (await this.usuarios.existsBy({ email })) {
      throw new ConflictException('Ya existe una cuenta con ese email');
    }
    const u = await this.usuarios.save(
      this.usuarios.create({
        email,
        fullName: dto.nombre.trim(),
        passwordHash: await bcrypt.hash(dto.password, 10),
        role: 'HUESPED',
      }),
    );
    return this.crearSesion(u);
  }

  private async crearSesion(u: User): Promise<Sesion> {
    const payload: UsuarioToken = { sub: u.id, email: u.email, rol: u.role, nombre: u.fullName };
    return {
      accessToken: await this.jwt.signAsync(payload),
      usuario: { id: u.id, email: u.email, nombre: u.fullName, rol: u.role },
    };
  }
}
