import type { MigrationInterface, QueryRunner } from 'typeorm';

/** RF-04 / RF-08: tablas de inventario y datos semilla (3 tipos, 15 habitaciones). */
export class InitInventario1764800000000 implements MigrationInterface {
  name = 'InitInventario1764800000000';

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE room_types (
        id SERIAL PRIMARY KEY,
        name VARCHAR(60) NOT NULL UNIQUE,
        description TEXT NOT NULL DEFAULT '',
        capacity INT NOT NULL CHECK (capacity > 0),
        base_rate NUMERIC(12,2) NOT NULL CHECK (base_rate >= 0),
        amenities TEXT[] NOT NULL DEFAULT '{}',
        images TEXT[] NOT NULL DEFAULT '{}'
      )`);
    await q.query(`
      CREATE TABLE rooms (
        id SERIAL PRIMARY KEY,
        number VARCHAR(10) NOT NULL UNIQUE,
        floor INT NOT NULL DEFAULT 1,
        status VARCHAR(20) NOT NULL DEFAULT 'DISPONIBLE'
          CHECK (status IN ('DISPONIBLE','OCUPADA','EN_LIMPIEZA','EN_MANTENIMIENTO')),
        room_type_id INT NOT NULL REFERENCES room_types(id)
      )`);

    // Datos semilla: 3 tipos
    await q.query(`
      INSERT INTO room_types (name, description, capacity, base_rate, amenities, images) VALUES
      ('Sencilla', 'Habitación para una o dos personas con vista al jardín', 2, 180000,
        ARRAY['Wi-Fi','TV','Aire acondicionado'], ARRAY['https://picsum.photos/seed/sencilla/600/400']),
      ('Doble', 'Habitación amplia con dos camas dobles', 4, 280000,
        ARRAY['Wi-Fi','TV','Aire acondicionado','Minibar'], ARRAY['https://picsum.photos/seed/doble/600/400']),
      ('Suite', 'Suite con vista al mar, sala y jacuzzi', 3, 520000,
        ARRAY['Wi-Fi','TV','Aire acondicionado','Minibar','Jacuzzi','Vista al mar'], ARRAY['https://picsum.photos/seed/suite/600/400'])
    `);
    // 15 habitaciones: 101-106 sencillas, 201-206 dobles, 301-303 suites
    await q.query(`
      INSERT INTO rooms (number, floor, room_type_id)
      SELECT n::text, 1, (SELECT id FROM room_types WHERE name='Sencilla') FROM generate_series(101,106) n
      UNION ALL
      SELECT n::text, 2, (SELECT id FROM room_types WHERE name='Doble') FROM generate_series(201,206) n
      UNION ALL
      SELECT n::text, 3, (SELECT id FROM room_types WHERE name='Suite') FROM generate_series(301,303) n
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE rooms`);
    await q.query(`DROP TABLE room_types`);
  }
}
