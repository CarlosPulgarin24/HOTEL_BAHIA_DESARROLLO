import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoomType } from '../inventario/entities/room-type.entity.js';
import { Room } from '../inventario/entities/room.entity.js';
import { CatalogoController } from './catalogo.controller.js';
import { CatalogoService } from './catalogo.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([RoomType, Room])],
  controllers: [CatalogoController],
  providers: [CatalogoService],
})
export class CatalogoModule {}
