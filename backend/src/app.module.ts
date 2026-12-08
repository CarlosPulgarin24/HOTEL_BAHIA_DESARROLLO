import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import { typeOrmOptions } from './database/typeorm.config.js';
import { CatalogoModule } from './catalogo/catalogo.module.js';
import { HealthModule } from './health/health.module.js';
import { AuthModule } from './auth/auth.module.js';
import { InventarioModule } from './inventario/inventario.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? 'info',
        // No registrar cabeceras sensibles (tokens JWT)
        redact: ['req.headers.authorization'],
      },
    }),
    TypeOrmModule.forRootAsync({ useFactory: typeOrmOptions }),
    AuthModule,
    HealthModule,
    CatalogoModule,
    InventarioModule,
  ],
})
export class AppModule {}
