import { Type } from 'class-transformer';
import {
  IsInt,
  IsNumber,
  IsOptional,
  Matches,
  Max,
  Min,
} from 'class-validator';

const FECHA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const MENSAJE_FECHA = 'debe tener el formato AAAA-MM-DD';

/**
 * Filtros de GET /catalogo/tipos (todos opcionales).
 * Las reglas entre campos (salida > llegada, precioMin <= precioMax, etc.)
 * se validan en CatalogoService.validar().
 */
export class ConsultarCatalogoDto {
  /** Fecha de llegada (check-in), AAAA-MM-DD. */
  @IsOptional()
  @Matches(FECHA, { message: `llegada ${MENSAJE_FECHA}` })
  llegada?: string;

  /** Fecha de salida (check-out), AAAA-MM-DD. */
  @IsOptional()
  @Matches(FECHA, { message: `salida ${MENSAJE_FECHA}` })
  salida?: string;

  /** Número de huéspedes: solo tipos con capacidad suficiente. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  huespedes?: number;

  /** Id del tipo de habitación. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  tipoId?: number;

  /** Tarifa base mínima por noche (COP). */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  precioMin?: number;

  /** Tarifa base máxima por noche (COP). */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  precioMax?: number;
}
