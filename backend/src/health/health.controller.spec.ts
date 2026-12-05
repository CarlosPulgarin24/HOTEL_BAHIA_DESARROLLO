import { ServiceUnavailableException } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  it('responde ok cuando la base de datos contesta', async () => {
    const db = { query: vi.fn().mockResolvedValue([{ '?column?': 1 }]) };
    const ctrl = new HealthController(db as unknown as DataSource);
    await expect(ctrl.health()).resolves.toEqual({ status: 'ok', db: 'up' });
  });

  it('lanza 503 cuando la base de datos falla', async () => {
    const db = { query: vi.fn().mockRejectedValue(new Error('down')) };
    const ctrl = new HealthController(db as unknown as DataSource);
    await expect(ctrl.health()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('expone versión y commit desde variables de entorno', () => {
    process.env.APP_VERSION = '9.9.9';
    process.env.GIT_COMMIT = 'abc123';
    const ctrl = new HealthController({} as DataSource);
    expect(ctrl.version()).toEqual({ version: '9.9.9', commit: 'abc123' });
    delete process.env.APP_VERSION;
    delete process.env.GIT_COMMIT;
  });

  it('usa la versión de package.json y commit "local" si no hay variables', () => {
    const ctrl = new HealthController({} as DataSource);
    const v = ctrl.version();
    expect(v.version).toMatch(/^\d+\.\d+\.\d+/);
    expect(v.commit).toBe('local');
  });
});
