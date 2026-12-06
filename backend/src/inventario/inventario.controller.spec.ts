import { InventarioController } from './inventario.controller.js';
import type { InventarioService } from './inventario.service.js';

describe('InventarioController', () => {
  const s = {
    listarTipos: vi.fn().mockResolvedValue('lt'),
    obtenerTipo: vi.fn().mockResolvedValue('ot'),
    crearTipo: vi.fn().mockResolvedValue('ct'),
    actualizarTipo: vi.fn().mockResolvedValue('at'),
    eliminarTipo: vi.fn().mockResolvedValue(undefined),
    listarHabitaciones: vi.fn().mockResolvedValue('lh'),
    obtenerHabitacion: vi.fn().mockResolvedValue('oh'),
    crearHabitacion: vi.fn().mockResolvedValue('ch'),
    actualizarHabitacion: vi.fn().mockResolvedValue('ah'),
    cambiarEstado: vi.fn().mockResolvedValue('ce'),
    eliminarHabitacion: vi.fn().mockResolvedValue(undefined),
  };
  const c = new InventarioController(s as unknown as InventarioService);

  it('delega cada ruta al servicio', async () => {
    await expect(c.listarTipos()).resolves.toBe('lt');
    await expect(c.obtenerTipo(1)).resolves.toBe('ot');
    await expect(c.crearTipo({ nombre: 'A', capacidad: 1, tarifaBase: 1 })).resolves.toBe('ct');
    await expect(c.actualizarTipo(1, { capacidad: 2 })).resolves.toBe('at');
    await c.eliminarTipo(1);
    await expect(c.listarHabitaciones({ estado: 'OCUPADA' })).resolves.toBe('lh');
    await expect(c.obtenerHabitacion(2)).resolves.toBe('oh');
    await expect(c.crearHabitacion({ numero: '1', tipoId: 1 })).resolves.toBe('ch');
    await expect(c.actualizarHabitacion(2, { piso: 3 })).resolves.toBe('ah');
    await expect(c.cambiarEstado(2, { estado: 'EN_LIMPIEZA' })).resolves.toBe('ce');
    await c.eliminarHabitacion(2);

    expect(s.eliminarTipo).toHaveBeenCalledWith(1);
    expect(s.cambiarEstado).toHaveBeenCalledWith(2, 'EN_LIMPIEZA');
    expect(s.eliminarHabitacion).toHaveBeenCalledWith(2);
  });
});
