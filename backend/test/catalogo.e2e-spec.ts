import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

interface Tipo {
  nombre: string;
  capacidad: number;
  tarifaBase: number;
  habitacionesDisponibles: number;
}

/**
 * RF-01 contra PostgreSQL real con los datos semilla:
 * Sencilla (2 pers., 180.000), Doble (4 pers., 280.000), Suite (3 pers., 520.000).
 */
describe('GET /catalogo/tipos (e2e)', () => {
  let app: INestApplication<App>;
  const get = (query: Record<string, string | number> = {}) =>
    request(app.getHttpServer()).get('/catalogo/tipos').query(query);
  const nombres = (body: Tipo[]) => body.map((t) => t.nombre);

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    // Igual que en main.ts
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('sin filtros devuelve los 3 tipos ordenados por precio', async () => {
    const res = await get().expect(200);
    expect(nombres(res.body)).toEqual(['Sencilla', 'Doble', 'Suite']);
    expect(res.body[0]).toMatchObject({
      capacidad: 2,
      tarifaBase: 180000,
      habitacionesDisponibles: 6,
    });
  });

  it('filtra por número de huéspedes', async () => {
    const res = await get({ huespedes: 4 }).expect(200);
    expect(nombres(res.body)).toEqual(['Doble']);
  });

  it('filtra por rango de precio', async () => {
    const res = await get({ precioMin: 200000, precioMax: 600000 }).expect(200);
    expect(nombres(res.body)).toEqual(['Doble', 'Suite']);
  });

  it('filtra por tipo', async () => {
    const todos = (await get().expect(200)).body as (Tipo & { id: number })[];
    const suite = todos.find((t) => t.nombre === 'Suite')!;
    const res = await get({ tipoId: suite.id }).expect(200);
    expect(nombres(res.body)).toEqual(['Suite']);
  });

  it('acepta un rango de fechas futuro', async () => {
    const res = await get({
      llegada: '2099-01-10',
      salida: '2099-01-12',
    }).expect(200);
    expect(res.body).toHaveLength(3);
  });

  it('responde 400 con fechas pasadas o mal escritas', async () => {
    await get({ llegada: '2020-01-01', salida: '2020-01-03' }).expect(400);
    await get({ llegada: '10-01-2099', salida: '12-01-2099' }).expect(400);
    await get({ llegada: '2099-01-10' }).expect(400);
  });

  it('responde 400 con números inválidos', async () => {
    await get({ huespedes: 0 }).expect(400);
    await get({ huespedes: 'dos' }).expect(400);
    await get({ precioMin: 500000, precioMax: 100000 }).expect(400);
  });
});
