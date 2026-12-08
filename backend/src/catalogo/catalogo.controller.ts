import { Controller, Get, Query } from '@nestjs/common';
import { Publico } from '../auth/decorators.js';
import { CatalogoService, type TipoCatalogo } from './catalogo.service.js';
import { ConsultarCatalogoDto } from './dto/consultar-catalogo.dto.js';

@Publico()
@Controller('catalogo')
export class CatalogoController {
  constructor(private readonly catalogo: CatalogoService) {}

  /**
   * RF-01: catálogo público de tipos de habitación.
   * Ej.: GET /catalogo/tipos?llegada=2026-12-20&salida=2026-12-23&huespedes=2&precioMax=300000
   */
  @Get('tipos')
  tipos(@Query() filtros: ConsultarCatalogoDto): Promise<TipoCatalogo[]> {
    return this.catalogo.buscar(filtros);
  }
}
