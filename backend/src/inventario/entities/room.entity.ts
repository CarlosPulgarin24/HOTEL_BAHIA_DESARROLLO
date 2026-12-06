import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { RoomType } from './room-type.entity.js';

/** Estados operativos de una habitación (CHECK de la tabla rooms). */
export const ESTADOS_HABITACION = [
  'DISPONIBLE',
  'OCUPADA',
  'EN_LIMPIEZA',
  'EN_MANTENIMIENTO',
] as const;
export type EstadoHabitacion = (typeof ESTADOS_HABITACION)[number];

/** Habitación física (tabla rooms, creada en la migración inicial). */
@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 10, unique: true })
  number: string;

  @Column({ type: 'int', default: 1 })
  floor: number;

  // El tipo se indica a mano: TypeORM no puede deducirlo de un tipo unión
  @Column({ type: 'varchar', length: 20, default: 'DISPONIBLE' })
  status: EstadoHabitacion;

  @Column({ name: 'room_type_id' })
  roomTypeId: number;

  @ManyToOne(() => RoomType, (type) => type.rooms)
  @JoinColumn({ name: 'room_type_id' })
  // Relation<> evita el error de importación circular entre las dos entidades
  roomType: Relation<RoomType>;
}
