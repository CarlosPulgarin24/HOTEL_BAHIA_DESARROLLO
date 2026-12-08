import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ActualizarHabitacionDto,
  CambiarEstadoDto,
  CrearHabitacionDto,
  FiltroHabitacionesDto,
} from './dto/habitacion.dto.js';
import { ActualizarTipoDto, CrearTipoDto } from './dto/tipo.dto.js';
import { InventarioService } from './inventario.service.js';
import { Roles } from '../auth/decorators.js';

/**
 * RF-04 Inventario de habitaciones.
 * Solo Administrador; la recepción puede consultar habitaciones y cambiar su estado.
 */
@Roles('ADMINISTRADOR')
@Controller('inventario')
export class InventarioController {
  constructor(private readonly inventario: InventarioService) {}

  // ----- Tipos -----
  @Get('tipos')
  listarTipos() {
    return this.inventario.listarTipos();
  }

  @Get('tipos/:id')
  obtenerTipo(@Param('id', ParseIntPipe) id: number) {
    return this.inventario.obtenerTipo(id);
  }

  @Post('tipos')
  crearTipo(@Body() dto: CrearTipoDto) {
    return this.inventario.crearTipo(dto);
  }

  @Patch('tipos/:id')
  actualizarTipo(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarTipoDto) {
    return this.inventario.actualizarTipo(id, dto);
  }

  @Delete('tipos/:id')
  @HttpCode(204)
  eliminarTipo(@Param('id', ParseIntPipe) id: number) {
    return this.inventario.eliminarTipo(id);
  }

  // ----- Habitaciones -----
  @Roles('ADMINISTRADOR', 'RECEPCIONISTA')
  @Get('habitaciones')
  listarHabitaciones(@Query() filtros: FiltroHabitacionesDto) {
    return this.inventario.listarHabitaciones(filtros);
  }

  @Roles('ADMINISTRADOR', 'RECEPCIONISTA')
  @Get('habitaciones/:id')
  obtenerHabitacion(@Param('id', ParseIntPipe) id: number) {
    return this.inventario.obtenerHabitacion(id);
  }

  @Post('habitaciones')
  crearHabitacion(@Body() dto: CrearHabitacionDto) {
    return this.inventario.crearHabitacion(dto);
  }

  @Patch('habitaciones/:id')
  actualizarHabitacion(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarHabitacionDto,
  ) {
    return this.inventario.actualizarHabitacion(id, dto);
  }

  @Roles('ADMINISTRADOR', 'RECEPCIONISTA')
  @Patch('habitaciones/:id/estado')
  cambiarEstado(@Param('id', ParseIntPipe) id: number, @Body() dto: CambiarEstadoDto) {
    return this.inventario.cambiarEstado(id, dto.estado);
  }

  @Delete('habitaciones/:id')
  @HttpCode(204)
  eliminarHabitacion(@Param('id', ParseIntPipe) id: number) {
    return this.inventario.eliminarHabitacion(id);
  }
}
