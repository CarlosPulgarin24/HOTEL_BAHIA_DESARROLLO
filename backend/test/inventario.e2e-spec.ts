import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

/**
 * RF-04 contra PostgreSQL real. Crea su propio tipo y habitación
 * y los borra al final, para no alterar los datos semilla.
 */
describe('Inventario (e2e)', () => {
  let app: INestApplication<App>;
  let tipoId: number;
  let habId: number;
  let token = '';
  /** Peticiones con el token del administrador (RF-08: el inventario es solo para Administrador). */
  const http = () => {
    const r = request(app.getHttpServer());
    const bearer = `Bearer ${token}`;
    return {
      get: (url: string) => r.get(url).set('Authorization', bearer),
      post: (url: string) => r.post(url).set('Authorization', bearer),
      patch: (url: string) => r.patch(url).set('Authorization', bearer),
      delete: (url: string) => r.delete(url).set('Authorization', bearer),
    };
  };
  const sufijo = Date.now().toString().slice(-6);

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@hotelbahia.com', password: process.env.SEED_ADMIN_PASSWORD });
    token = res.body.accessToken;
  });

  afterAll(async () => {
    // Limpieza por si alguna prueba falló a mitad de camino
    if (habId) await http().delete(`/inventario/habitaciones/${habId}`);
    if (tipoId) await http().delete(`/inventario/tipos/${tipoId}`);
    await app.close();
  });

  it('lista los 15 cuartos semilla', async () => {
    const res = await http().get('/inventario/habitaciones').expect(200);
    expect(res.body.length).toBeGreaterThanOrEqual(15);
    expect(res.body[0]).toHaveProperty('roomType');
  });

  it('crea un tipo nuevo', async () => {
    const res = await http()
      .post('/inventario/tipos')
      .send({ nombre: `Prueba ${sufijo}`, capacidad: 2, tarifaBase: 150000, amenidades: ['Wi-Fi'] })
      .expect(201);
    tipoId = res.body.id;
    expect(res.body.baseRate).toBe(150000);
  });

  it('rechaza un tipo con datos inválidos (400)', () => {
    return http().post('/inventario/tipos').send({ nombre: '', capacidad: 0 }).expect(400);
  });

  it('rechaza un nombre de tipo repetido (409)', () => {
    return http()
      .post('/inventario/tipos')
      .send({ nombre: 'Suite', capacidad: 2, tarifaBase: 1 })
      .expect(409);
  });

  it('crea una habitación de ese tipo', async () => {
    const res = await http()
      .post('/inventario/habitaciones')
      .send({ numero: `T${sufijo}`, piso: 9, tipoId })
      .expect(201);
    habId = res.body.id;
    expect(res.body.status).toBe('DISPONIBLE');
  });

  it('rechaza un número de habitación repetido (409)', () => {
    return http().post('/inventario/habitaciones').send({ numero: '101', tipoId }).expect(409);
  });

  it('cambia el estado a EN_MANTENIMIENTO', async () => {
    const res = await http()
      .patch(`/inventario/habitaciones/${habId}/estado`)
      .send({ estado: 'EN_MANTENIMIENTO' })
      .expect(200);
    expect(res.body.status).toBe('EN_MANTENIMIENTO');
  });

  it('rechaza un estado que no existe (400)', () => {
    return http()
      .patch(`/inventario/habitaciones/${habId}/estado`)
      .send({ estado: 'ROTA' })
      .expect(400);
  });

  it('filtra habitaciones por estado', async () => {
    const res = await http().get('/inventario/habitaciones?estado=EN_MANTENIMIENTO').expect(200);
    expect(res.body.map((h: { id: number }) => h.id)).toContain(habId);
  });

  it('no deja borrar un tipo que tiene habitaciones (409)', () => {
    return http().delete(`/inventario/tipos/${tipoId}`).expect(409);
  });

  it('borra la habitación y luego el tipo (204)', async () => {
    await http().delete(`/inventario/habitaciones/${habId}`).expect(204);
    await http().delete(`/inventario/tipos/${tipoId}`).expect(204);
    await http().get(`/inventario/tipos/${tipoId}`).expect(404);
    habId = 0;
    tipoId = 0;
  });
});
