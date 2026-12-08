import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { Publico, UsuarioActual, type UsuarioToken } from './decorators.js';
import { LoginDto, RegistroDto } from './dto/auth.dto.js';

/** RF-08 Inicio de sesión con JWT por rol. */
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Publico()
  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  /** Cualquier persona puede crear su cuenta de Huésped. */
  @Publico()
  @Post('registro')
  registro(@Body() dto: RegistroDto) {
    return this.auth.registro(dto);
  }

  /** Datos del usuario de la sesión actual (requiere token). */
  @Get('perfil')
  perfil(@UsuarioActual() u: UsuarioToken) {
    return { id: u.sub, email: u.email, nombre: u.nombre, rol: u.rol };
  }
}
