import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

/** Cuerpo de POST /auth/login. */
export class LoginDto {
  @IsEmail({}, { message: 'email no es válido' })
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}

/** Cuerpo de POST /auth/registro (crea siempre un Huésped). */
export class RegistroDto {
  @IsEmail({}, { message: 'email no es válido' })
  @MaxLength(120)
  email: string;

  @IsString()
  @MinLength(8, { message: 'la contraseña debe tener al menos 8 caracteres' })
  @MaxLength(72)
  password: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nombre: string;
}
