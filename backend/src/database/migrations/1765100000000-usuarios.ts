import bcrypt from 'bcryptjs';
import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * RF-08: tabla de usuarios y un usuario semilla por rol.
 * Las contraseñas NO están en el código: se leen de variables de entorno
 * (SEED_ADMIN_PASSWORD, SEED_RECEPCION_PASSWORD, SEED_HUESPED_PASSWORD).
 * Si una no está definida, ese usuario simplemente no se crea.
 */
export class Usuarios1765100000000 implements MigrationInterface {
  name = 'Usuarios1765100000000';

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(120) NOT NULL UNIQUE,
        password_hash VARCHAR(100) NOT NULL,
        full_name VARCHAR(120) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'HUESPED'
          CHECK (role IN ('HUESPED','RECEPCIONISTA','ADMINISTRADOR')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);

    const semilla: [string, string, string, string | undefined][] = [
      ['admin@hotelbahia.com', 'Administrador Bahía', 'ADMINISTRADOR', process.env.SEED_ADMIN_PASSWORD],
      ['recepcion@hotelbahia.com', 'Recepción Bahía', 'RECEPCIONISTA', process.env.SEED_RECEPCION_PASSWORD],
      ['huesped@hotelbahia.com', 'Huésped de Prueba', 'HUESPED', process.env.SEED_HUESPED_PASSWORD],
    ];
    for (const [email, nombre, rol, clave] of semilla) {
      if (!clave) continue;
      await q.query(
        `INSERT INTO users (email, password_hash, full_name, role) VALUES ($1, $2, $3, $4)`,
        [email, await bcrypt.hash(clave, 10), nombre, rol],
      );
    }
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE users`);
  }
}
