import { ConflictException, NotFoundException } from '@nestjs/common';
import { QueryFailedError, type Repository } from 'typeorm';
import type { RoomType } from './entities/room-type.entity.js';
import type { Room } from './entities/room.entity.js';
import { esReservable, InventarioService } from './inventario.service.js';

/** Error de PostgreSQL simulado (unicidad 23505, llave foránea 23503). */
function errorPg(code: string) {
  const e = new QueryFailedError('q', [], new Error('pg'));
  (e as unknown as { driverError: { code: string } }).driverError = { code };
  return e;
}

function repo() {
  return {
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn((x: unknown) => x),
    save: vi.fn(async (x: unknown) => x),
    delete: vi.fn(),
  };
}

describe('InventarioService', () => {
  let tipos: ReturnType<typeof repo>;
  let habs: ReturnType<typeof repo>;
  let s: InventarioService;
  const tipo = { id: 1, name: 'Doble', rooms: [] } as unknown as RoomType;
  const hab = { id: 7, number: '201', roomTypeId: 1, status: 'DISPONIBLE' } as Room;

  beforeEach(() => {
    tipos = repo();
    habs = repo();
    s = new InventarioService(
      tipos as unknown as Repository<RoomType>,
      habs as unknown as Repository<Room>,
    );
  });

  describe('esReservable', () => {
    it('no permite reservar habitaciones en mantenimiento', () => {
      expect(esReservable({ status: 'EN_MANTENIMIENTO' })).toBe(false);
      expect(esReservable({ status: 'EN_LIMPIEZA' })).toBe(true);
    });
  });

  describe('tipos', () => {
    it('lista ordenado por id', async () => {
      tipos.find.mockResolvedValue([tipo]);
      await expect(s.listarTipos()).resolves.toEqual([tipo]);
      expect(tipos.find).toHaveBeenCalledWith({ order: { id: 'ASC' } });
    });

    it('obtenerTipo lanza 404 si no existe', async () => {
      tipos.findOne.mockResolvedValue(null);
      await expect(s.obtenerTipo(9)).rejects.toBeInstanceOf(NotFoundException);
    });

    it('crea un tipo con valores por defecto', async () => {
      const r = await s.crearTipo({ nombre: 'Familiar', capacidad: 5, tarifaBase: 400000 });
      expect(r).toMatchObject({ name: 'Familiar', description: '', amenities: [], images: [] });
    });

    it('crea un tipo con todos los campos', async () => {
      const r = await s.crearTipo({
        nombre: 'Lujo',
        descripcion: 'd',
        capacidad: 2,
        tarifaBase: 1,
        amenidades: ['Wi-Fi'],
        imagenes: ['x.jpg'],
      });
      expect(r).toMatchObject({ description: 'd', amenities: ['Wi-Fi'], images: ['x.jpg'] });
    });

    it('nombre repetido responde 409', async () => {
      tipos.save.mockRejectedValue(errorPg('23505'));
      await expect(s.crearTipo({ nombre: 'Doble', capacidad: 2, tarifaBase: 1 })).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('otros errores de base de datos se propagan', async () => {
      tipos.save.mockRejectedValue(new Error('caída'));
      await expect(s.crearTipo({ nombre: 'X', capacidad: 2, tarifaBase: 1 })).rejects.toThrow('caída');
    });

    it('actualiza solo los campos enviados', async () => {
      tipos.findOne.mockResolvedValue({ ...tipo, capacity: 2, baseRate: 1 });
      const r = await s.actualizarTipo(1, { tarifaBase: 300000 });
      expect(r).toMatchObject({ name: 'Doble', capacity: 2, baseRate: 300000 });
    });

    it('actualiza todos los campos', async () => {
      tipos.findOne.mockResolvedValue({ ...tipo });
      const r = await s.actualizarTipo(1, {
        nombre: 'N',
        descripcion: 'D',
        capacidad: 3,
        tarifaBase: 2,
        amenidades: ['a'],
        imagenes: ['i'],
      });
      expect(r).toMatchObject({ name: 'N', description: 'D', capacity: 3, amenities: ['a'], images: ['i'] });
    });

    it('no elimina un tipo con habitaciones (409)', async () => {
      tipos.findOne.mockResolvedValue({ ...tipo, rooms: [hab] });
      await expect(s.eliminarTipo(1)).rejects.toBeInstanceOf(ConflictException);
      expect(tipos.delete).not.toHaveBeenCalled();
    });

    it('elimina un tipo sin habitaciones', async () => {
      tipos.findOne.mockResolvedValue({ ...tipo, rooms: undefined });
      await s.eliminarTipo(1);
      expect(tipos.delete).toHaveBeenCalledWith(1);
    });
  });

  describe('habitaciones', () => {
    it('lista sin filtros', async () => {
      habs.find.mockResolvedValue([hab]);
      await s.listarHabitaciones();
      expect(habs.find).toHaveBeenCalledWith(expect.objectContaining({ where: {} }));
    });

    it('lista filtrando por estado y tipo', async () => {
      habs.find.mockResolvedValue([]);
      await s.listarHabitaciones({ estado: 'EN_LIMPIEZA', tipoId: 2 });
      expect(habs.find).toHaveBeenCalledWith(
        expect.objectContaining({ where: { status: 'EN_LIMPIEZA', roomTypeId: 2 } }),
      );
    });

    it('obtenerHabitacion lanza 404 si no existe', async () => {
      habs.findOne.mockResolvedValue(null);
      await expect(s.obtenerHabitacion(1)).rejects.toBeInstanceOf(NotFoundException);
    });

    it('crea una habitación DISPONIBLE en piso 1 por defecto', async () => {
      tipos.findOne.mockResolvedValue(tipo);
      const r = await s.crearHabitacion({ numero: '401', tipoId: 1 });
      expect(r).toMatchObject({ number: '401', floor: 1, status: 'DISPONIBLE', roomTypeId: 1 });
    });

    it('crea una habitación con piso y estado indicados', async () => {
      tipos.findOne.mockResolvedValue(tipo);
      const r = await s.crearHabitacion({ numero: '402', tipoId: 1, piso: 4, estado: 'EN_MANTENIMIENTO' });
      expect(r).toMatchObject({ floor: 4, status: 'EN_MANTENIMIENTO' });
    });

    it('no crea habitación si el tipo no existe (404)', async () => {
      tipos.findOne.mockResolvedValue(null);
      await expect(s.crearHabitacion({ numero: '1', tipoId: 99 })).rejects.toBeInstanceOf(NotFoundException);
    });

    it('número repetido responde 409', async () => {
      tipos.findOne.mockResolvedValue(tipo);
      habs.save.mockRejectedValue(errorPg('23505'));
      await expect(s.crearHabitacion({ numero: '201', tipoId: 1 })).rejects.toBeInstanceOf(ConflictException);
    });

    it('actualiza número y piso', async () => {
      habs.findOne.mockResolvedValue({ ...hab });
      const r = await s.actualizarHabitacion(7, { numero: '210', piso: 2 });
      expect(r).toMatchObject({ number: '210', floor: 2 });
      expect(tipos.findOne).not.toHaveBeenCalled();
    });

    it('cambia el tipo validando que exista', async () => {
      habs.findOne.mockResolvedValue({ ...hab });
      tipos.findOne.mockResolvedValue({ id: 2 });
      const r = await s.actualizarHabitacion(7, { tipoId: 2 });
      expect(r.roomTypeId).toBe(2);
    });

    it('enviar el mismo tipo no consulta de nuevo', async () => {
      habs.findOne.mockResolvedValue({ ...hab });
      await s.actualizarHabitacion(7, { tipoId: 1 });
      expect(tipos.findOne).not.toHaveBeenCalled();
    });

    it('cambia el estado operativo', async () => {
      habs.findOne.mockResolvedValue({ ...hab });
      const r = await s.cambiarEstado(7, 'EN_MANTENIMIENTO');
      expect(r.status).toBe('EN_MANTENIMIENTO');
    });

    it('elimina una habitación', async () => {
      habs.findOne.mockResolvedValue(hab);
      await s.eliminarHabitacion(7);
      expect(habs.delete).toHaveBeenCalledWith(7);
    });

    it('no elimina si tiene registros asociados (409)', async () => {
      habs.findOne.mockResolvedValue(hab);
      habs.delete.mockRejectedValue(errorPg('23503'));
      await expect(s.eliminarHabitacion(7)).rejects.toBeInstanceOf(ConflictException);
    });
  });
});
