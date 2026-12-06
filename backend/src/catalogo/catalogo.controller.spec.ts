import { CatalogoController } from './catalogo.controller.js';
import type { CatalogoService } from './catalogo.service.js';

describe('CatalogoController', () => {
  it('pasa los filtros al servicio y devuelve su resultado', async () => {
    const buscar = vi.fn().mockResolvedValue([{ id: 1 }]);
    const ctrl = new CatalogoController({
      buscar,
    } as unknown as CatalogoService);
    await expect(ctrl.tipos({ huespedes: 2 })).resolves.toEqual([{ id: 1 }]);
    expect(buscar).toHaveBeenCalledWith({ huespedes: 2 });
  });
});
