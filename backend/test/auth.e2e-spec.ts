import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

/**
 * RF-08 contra PostgreSQL real.
 * Necesita SEED_ADMIN_PASSWORD y SEED_HUESPED_PASSWORD (en .env local o en el CI).
 */
describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  const http = () => request(app.getHttpServer());
  const login = (email: string, password = '') => http().post('/auth/login').send({ email, password });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('el administrador semilla inicia sesión y recibe un JWT', async () => {
    const res = await login('admin@hotelbahia.com', process.env.SEED_ADMIN_PASSWORD).expect(200);
    expect(res.body.accessToken.split('.')).toHaveLength(3);
    expect(res.body.usuario.rol).toBe('ADMINISTRADOR');
    expect(res.body.usuario).not.toHaveProperty('passwordHash');
  });

  it('contraseña incorrecta responde 401', () => {
    return login('admin@hotelbahia.com', 'incorrecta').expect(401);
  });

  it('las rutas públicas siguen abiertas', async () => {
    await http().get('/health').expect(200);
    await http().get('/catalogo/tipos').expect(200);
  });

  it('el inventario sin token responde 401', () => {
    return http().get('/inventario/tipos').expect(401);
  });

  it('un huésped no puede administrar el inventario (403)', async () => {
    const res = await login('huesped@hotelbahia.com', process.env.SEED_HUESPED_PASSWORD).expect(200);
    await http().get('/inventario/tipos').set('Authorization', `Bearer ${res.body.accessToken}`).expect(403);
  });

  it('registro crea un huésped que puede ver su perfil', async () => {
    const email = `nuevo${Date.now()}@correo.com`;
    const reg = await http()
      .post('/auth/registro')
      .send({ email, password: 'Segura123', nombre: 'Nuevo Huésped' })
      .expect(201);
    expect(reg.body.usuario.rol).toBe('HUESPED');
    const perfil = await http()
      .get('/auth/perfil')
      .set('Authorization', `Bearer ${reg.body.accessToken}`)
      .expect(200);
    expect(perfil.body.email).toBe(email);
    await http().post('/auth/registro').send({ email, password: 'Segura123', nombre: 'X' }).expect(409);
  });
});
