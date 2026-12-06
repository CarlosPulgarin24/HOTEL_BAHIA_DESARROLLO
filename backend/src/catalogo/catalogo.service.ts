import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  type FindOptionsWhere,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { RoomType } from '../inventario/entities/room-type.entity.js';
import type { Room } from '../inventario/entities/room.entity.js';
import type { ConsultarCatalogoDto } from './dto/consultar-catalogo.dto.js';

/** Un tipo de habitación tal como lo ve el huésped en el catálogo. */
export interface TipoCatalogo {
  id: number;
  nombre: string;
  descripcion: string;
  capacidad: number;
  tarifaBase: number;
  amenidades: string[];
  imagenes: string[];
  habitacionesDisponibles: number;
}

/** Fecha de hoy (AAAA-MM-DD) en la zona horaria del hotel. */
export function hoyEnColombia(ahora: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
  }).format(ahora);
}

/** Comprueba que una fecha AAAA-MM-DD exista en el calendario (p. ej. no 2026-02-30). */
function fechaValida(fecha: string): boolean {
  const d = new Date(`${fecha}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(fecha);
}

@Injectable()
export class CatalogoService {
  constructor(
    @InjectRepository(RoomType)
    private readonly tipos: Repository<RoomType>,
  ) {}

  /** RF-01: tipos de habitación que cumplen los filtros, de menor a mayor precio. */
  async buscar(filtros: ConsultarCatalogoDto): Promise<TipoCatalogo[]> {
    this.validar(filtros);

    const tipos = await this.tipos.find({
      where: this.construirFiltro(filtros),
      relations: { rooms: true },
      order: { baseRate: 'ASC', id: 'ASC' },
    });

    const resultado = tipos.map((t) => this.aCatalogo(t));
    // Si el huésped pidió fechas, solo se muestran tipos con cupo
    return filtros.llegada
      ? resultado.filter((t) => t.habitacionesDisponibles > 0)
      : resultado;
  }

  /** Reglas entre campos que el DTO no puede expresar. Lanza 400 si alguna falla. */
  validar(f: ConsultarCatalogoDto, hoy: string = hoyEnColombia()): void {
    const errores: string[] = [];

    if (Boolean(f.llegada) !== Boolean(f.salida)) {
      errores.push('llegada y salida deben enviarse juntas');
    } else if (f.llegada && f.salida) {
      if (!fechaValida(f.llegada))
        errores.push('llegada no es una fecha válida');
      if (!fechaValida(f.salida)) errores.push('salida no es una fecha válida');
      if (f.llegada < hoy)
        errores.push('llegada no puede ser una fecha pasada');
      if (f.salida <= f.llegada)
        errores.push('salida debe ser posterior a llegada');
    }

    if (
      f.precioMin !== undefined &&
      f.precioMax !== undefined &&
      f.precioMin > f.precioMax
    ) {
      errores.push('precioMin no puede ser mayor que precioMax');
    }

    if (errores.length > 0) throw new BadRequestException(errores);
  }

  /** Traduce los filtros simples (tipo, huéspedes, precio) a un WHERE de TypeORM. */
  construirFiltro(f: ConsultarCatalogoDto): FindOptionsWhere<RoomType> {
    const where: FindOptionsWhere<RoomType> = {};
    if (f.tipoId !== undefined) where.id = f.tipoId;
    if (f.huespedes !== undefined)
      where.capacity = MoreThanOrEqual(f.huespedes);

    if (f.precioMin !== undefined && f.precioMax !== undefined) {
      where.baseRate = Between(f.precioMin, f.precioMax);
    } else if (f.precioMin !== undefined) {
      where.baseRate = MoreThanOrEqual(f.precioMin);
    } else if (f.precioMax !== undefined) {
      where.baseRate = LessThanOrEqual(f.precioMax);
    }
    return where;
  }

  /**
   * Habitaciones del tipo que se pueden ofrecer.
   * Por ahora se descuentan solo las que están en mantenimiento; cuando exista
   * la tabla de reservas (RF-03, Día 5) también se descontarán las reservadas
   * en el rango llegada–salida.
   */
  contarDisponibles(habitaciones: Room[] = []): number {
    return habitaciones.filter((h) => h.status !== 'EN_MANTENIMIENTO').length;
  }

  private aCatalogo(t: RoomType): TipoCatalogo {
    return {
      id: t.id,
      nombre: t.name,
      descripcion: t.description,
      capacidad: t.capacity,
      tarifaBase: t.baseRate,
      amenidades: t.amenities,
      imagenes: t.images,
      habitacionesDisponibles: this.contarDisponibles(t.rooms),
    };
  }
}
