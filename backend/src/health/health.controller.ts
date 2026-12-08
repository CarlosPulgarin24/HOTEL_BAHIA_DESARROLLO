import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { Publico } from '../auth/decorators.js';
import { DataSource } from 'typeorm';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const pkg = JSON.parse(
  readFileSync(join(import.meta.dirname, '..', '..', 'package.json'), 'utf8'),
) as { version: string };

@Publico()
@Controller()
export class HealthController {
  constructor(private readonly db: DataSource) {}

  /** Usado por Docker HEALTHCHECK, Render y el monitor externo. */
  @Get('health')
  async health() {
    try {
      await this.db.query('SELECT 1');
      return { status: 'ok', db: 'up' };
    } catch {
      throw new ServiceUnavailableException({ status: 'error', db: 'down' });
    }
  }

  /** Versión y commit en ejecución (los inyecta el pipeline). */
  @Get('version')
  version() {
    return {
      version: process.env.APP_VERSION ?? pkg.version,
      commit: process.env.GIT_COMMIT ?? 'local',
    };
  }
}
