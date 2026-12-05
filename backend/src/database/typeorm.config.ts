import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { MIGRATIONS } from './migrations/index.js';

/**
 * Configuración de la base de datos.
 * - Local: DATABASE_URL=postgres://postgres:postgres@localhost:5433/hotel_bahia
 * - Nube (Neon): DATABASE_URL con ?sslmode=require y DB_SSL=true
 * Las migraciones se ejecutan solas al arrancar (migrationsRun).
 */
export function typeOrmOptions(): TypeOrmModuleOptions {
  return {
    type: 'postgres',
    url:
      process.env.DATABASE_URL ??
      'postgres://postgres:postgres@localhost:5433/hotel_bahia',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    autoLoadEntities: true,
    synchronize: false,
    migrations: MIGRATIONS,
    migrationsRun: process.env.DB_MIGRATE !== 'false',
  };
}
