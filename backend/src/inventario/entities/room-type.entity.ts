import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Room } from './room.entity.js';

/**
 * Tipo de habitación (tabla room_types, creada en la migración inicial).
 * Compartida por el catálogo (RF-01) y el inventario (RF-04).
 */
@Entity('room_types')
export class RoomType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 60, unique: true })
  name: string;

  @Column({ type: 'text', default: '' })
  description: string;

  @Column({ type: 'int' })
  capacity: number;

  // NUMERIC llega como texto desde PostgreSQL: se convierte a número
  @Column({
    name: 'base_rate',
    type: 'numeric',
    precision: 12,
    scale: 2,
    transformer: {
      to: (v: number) => v,
      from: (v: string | null) => (v === null ? null : Number(v)),
    },
  })
  baseRate: number;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  amenities: string[];

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  images: string[];

  @OneToMany(() => Room, (room) => room.roomType)
  // Relation<> evita el error de importación circular entre las dos entidades
  rooms: Relation<Room>[];
}
