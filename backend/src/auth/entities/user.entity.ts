import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Roles del sistema (RF-08). */
export const ROLES = ['HUESPED', 'RECEPCIONISTA', 'ADMINISTRADOR'] as const;
export type Rol = (typeof ROLES)[number];

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 120, unique: true })
  email: string;

  /** Hash bcrypt: la contraseña nunca se guarda en texto plano. */
  @Column({ name: 'password_hash', length: 100, select: false })
  passwordHash: string;

  @Column({ name: 'full_name', length: 120 })
  fullName: string;

  @Column({ type: 'varchar', length: 20, default: 'HUESPED' })
  role: Rol;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
