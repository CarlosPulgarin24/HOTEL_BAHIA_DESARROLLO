import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

/** Cuerpo de POST /inventario/tipos. */
export class CrearTipoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  nombre: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  capacidad: number;

  /** Tarifa base por noche en COP. */
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  tarifaBase: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenidades?: string[];

  /** URLs de las imágenes. */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  imagenes?: string[];
}

/** Cuerpo de PATCH /inventario/tipos/:id (todos los campos opcionales). */
export class ActualizarTipoDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  nombre?: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  capacidad?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  tarifaBase?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenidades?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  imagenes?: string[];
}
