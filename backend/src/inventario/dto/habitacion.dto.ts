import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import {
  ESTADOS_HABITACION,
  type EstadoHabitacion,
} from '../entities/room.entity.js';

const MENSAJE_ESTADO = `estado debe ser uno de: ${ESTADOS_HABITACION.join(', ')}`;

/** Cuerpo de POST /inventario/habitaciones. */
export class CrearHabitacionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  numero: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  piso?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  tipoId: number;

  @IsOptional()
  @IsIn(ESTADOS_HABITACION, { message: MENSAJE_ESTADO })
  estado?: EstadoHabitacion;
}

/** Cuerpo de PATCH /inventario/habitaciones/:id. */
export class ActualizarHabitacionDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  numero?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  piso?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  tipoId?: number;
}

/** Cuerpo de PATCH /inventario/habitaciones/:id/estado. */
export class CambiarEstadoDto {
  @IsIn(ESTADOS_HABITACION, { message: MENSAJE_ESTADO })
  estado: EstadoHabitacion;
}

/** Filtros de GET /inventario/habitaciones. */
export class FiltroHabitacionesDto {
  @IsOptional()
  @IsIn(ESTADOS_HABITACION, { message: MENSAJE_ESTADO })
  estado?: EstadoHabitacion;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  tipoId?: number;
}
