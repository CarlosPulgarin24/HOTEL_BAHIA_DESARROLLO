import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, type FindOptionsWhere, Repository } from 'typeorm';
import type {
  ActualizarHabitacionDto,
  CrearHabitacionDto,
  FiltroHabitacionesDto,
} from './dto/habitacion.dto.js';
import type { ActualizarTipoDto, CrearTipoDto } from './dto/tipo.dto.js';
import { RoomType } from './entities/room-type.entity.js';
import { Room, type EstadoHabitacion } from './entities/room.entity.js';

/** Códigos de error de PostgreSQL que traducimos a 409 Conflict. */
const PG_UNICO = '23505';
const PG_LLAVE_FORANEA = '23503';

/** RF-04: una habitación en mantenimiento no se puede reservar. */
export function esReservable(habitacion: Pick<Room, 'status'>): boolean {
  return habitacion.status !== 'EN_MANTENIMIENTO';
}

@Injectable()
export class InventarioService {
  constructor(
    @InjectRepository(RoomType) private readonly tipos: Repository<RoomType>,
    @InjectRepository(Room) private readonly habitaciones: Repository<Room>,
  ) {}

  // ---------------- Tipos de habitación ----------------

  listarTipos(): Promise<RoomType[]> {
    return this.tipos.find({ order: { id: 'ASC' } });
  }

  async obtenerTipo(id: number): Promise<RoomType> {
    const tipo = await this.tipos.findOne({
      where: { id },
      relations: { rooms: true },
    });
    if (!tipo) throw new NotFoundException(`Tipo ${id} no existe`);
    return tipo;
  }

  crearTipo(dto: CrearTipoDto): Promise<RoomType> {
    const tipo = this.tipos.create({
      name: dto.nombre,
      description: dto.descripcion ?? '',
      capacity: dto.capacidad,
      baseRate: dto.tarifaBase,
      amenities: dto.amenidades ?? [],
      images: dto.imagenes ?? [],
    });
    return this.guardar(() => this.tipos.save(tipo), 'Ya existe un tipo con ese nombre');
  }

  async actualizarTipo(id: number, dto: ActualizarTipoDto): Promise<RoomType> {
    const tipo = await this.obtenerTipo(id);
    if (dto.nombre !== undefined) tipo.name = dto.nombre;
    if (dto.descripcion !== undefined) tipo.description = dto.descripcion;
    if (dto.capacidad !== undefined) tipo.capacity = dto.capacidad;
    if (dto.tarifaBase !== undefined) tipo.baseRate = dto.tarifaBase;
    if (dto.amenidades !== undefined) tipo.amenities = dto.amenidades;
    if (dto.imagenes !== undefined) tipo.images = dto.imagenes;
    return this.guardar(() => this.tipos.save(tipo), 'Ya existe un tipo con ese nombre');
  }

  async eliminarTipo(id: number): Promise<void> {
    const tipo = await this.obtenerTipo(id);
    if (tipo.rooms?.length) {
      throw new ConflictException('No se puede eliminar un tipo que tiene habitaciones');
    }
    await this.tipos.delete(id);
  }

  // ---------------- Habitaciones ----------------

  listarHabitaciones(f: FiltroHabitacionesDto = {}): Promise<Room[]> {
    const where: FindOptionsWhere<Room> = {};
    if (f.estado) where.status = f.estado;
    if (f.tipoId) where.roomTypeId = f.tipoId;
    return this.habitaciones.find({
      where,
      relations: { roomType: true },
      order: { number: 'ASC' },
    });
  }

  async obtenerHabitacion(id: number): Promise<Room> {
    const h = await this.habitaciones.findOne({
      where: { id },
      relations: { roomType: true },
    });
    if (!h) throw new NotFoundException(`Habitación ${id} no existe`);
    return h;
  }

  async crearHabitacion(dto: CrearHabitacionDto): Promise<Room> {
    await this.obtenerTipo(dto.tipoId); // 404 si el tipo no existe
    const h = this.habitaciones.create({
      number: dto.numero,
      floor: dto.piso ?? 1,
      roomTypeId: dto.tipoId,
      status: dto.estado ?? 'DISPONIBLE',
    });
    return this.guardar(() => this.habitaciones.save(h), `Ya existe la habitación ${dto.numero}`);
  }

  async actualizarHabitacion(id: number, dto: ActualizarHabitacionDto): Promise<Room> {
    const h = await this.obtenerHabitacion(id);
    if (dto.tipoId !== undefined && dto.tipoId !== h.roomTypeId) {
      await this.obtenerTipo(dto.tipoId);
      h.roomTypeId = dto.tipoId;
      h.roomType = undefined as unknown as RoomType; // que TypeORM use roomTypeId
    }
    if (dto.numero !== undefined) h.number = dto.numero;
    if (dto.piso !== undefined) h.floor = dto.piso;
    return this.guardar(() => this.habitaciones.save(h), 'Ya existe una habitación con ese número');
  }

  /** Cambia el estado operativo (Disponible, Ocupada, En limpieza, En mantenimiento). */
  async cambiarEstado(id: number, estado: EstadoHabitacion): Promise<Room> {
    const h = await this.obtenerHabitacion(id);
    h.status = estado;
    return this.habitaciones.save(h);
  }

  async eliminarHabitacion(id: number): Promise<void> {
    await this.obtenerHabitacion(id);
    await this.guardar(
      () => this.habitaciones.delete(id),
      'No se puede eliminar: la habitación tiene registros asociados',
    );
  }

  /** Ejecuta una escritura y traduce los errores de unicidad / llave foránea a 409. */
  private async guardar<T>(op: () => Promise<T>, mensaje: string): Promise<T> {
    try {
      return await op();
    } catch (e) {
      const code = (e as { driverError?: { code?: string } }).driverError?.code;
      if (e instanceof QueryFailedError && (code === PG_UNICO || code === PG_LLAVE_FORANEA)) {
        throw new ConflictException(mensaje);
      }
      throw e;
    }
  }
}
