import { BadRequestException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import type { RoomType } from '../inventario/entities/room-type.entity.js';
import type { Room } from '../inventario/entities/room.entity.js';
import { CatalogoService, hoyEnColombia } from './catalogo.service.js';

const hab = (status: Room['status']) => ({ status }) as Room;

const tipo = (over: Partial<RoomType> = {}): RoomType =>
  ({
    id: 1,
    name: 'Sencilla',
    description: 'Vista al jardín',
    capacity: 2,
    baseRate: 180000,
    amenities: ['Wi-Fi'],
    images: ['a.jpg'],
    rooms: [hab('DISPONIBLE'), hab('OCUPADA')],
    ...over,
  }) as RoomType;

describe('CatalogoService', () => {
  let find: ReturnType<typeof vi.fn>;
  let service: CatalogoService;
  const HOY = '2026-12-06';

  beforeEach(() => {
    find = vi.fn().mockResolvedValue([tipo()]);
    service = new CatalogoService({ find } as unknown as Repository<RoomType>);
  });

  describe('buscar', () => {
    it('devuelve los tipos con los nombres del catálogo y ordenados por precio', async () => {
      const res = await service.buscar({});
      expect(res).toEqual([
        {
          id: 1,
          nombre: 'Sencilla',
          descripcion: 'Vista al jardín',
          capacidad: 2,
          tarifaBase: 180000,
          amenidades: ['Wi-Fi'],
          imagenes: ['a.jpg'],
          habitacionesDisponibles: 2,
        },
      ]);
      expect(find).toHaveBeenCalledWith({
        where: {},
        relations: { rooms: true },
        order: { baseRate: 'ASC', id: 'ASC' },
      });
    });

    it('sin fechas muestra también los tipos sin cupo', async () => {
      find.mockResolvedValue([tipo({ rooms: [hab('EN_MANTENIMIENTO')] })]);
      const res = await service.buscar({});
      expect(res).toHaveLength(1);
      expect(res[0].habitacionesDisponibles).toBe(0);
    });

    it('con fechas oculta los tipos sin habitaciones disponibles', async () => {
      find.mockResolvedValue([
        tipo({ id: 1, rooms: [hab('EN_MANTENIMIENTO')] }),
        tipo({ id: 2, rooms: [hab('DISPONIBLE')] }),
      ]);
      const res = await service.buscar({
        llegada: '2099-01-10',
        salida: '2099-01-12',
      });
      expect(res.map((t) => t.id)).toEqual([2]);
    });

    it('no consulta la base de datos si los filtros son inválidos', async () => {
      await expect(
        service.buscar({ precioMin: 500, precioMax: 100 }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(find).not.toHaveBeenCalled();
    });
  });

  describe('validar', () => {
    const errores = (f: Parameters<CatalogoService['validar']>[0]) => {
      try {
        service.validar(f, HOY);
        return [];
      } catch (e) {
        expect(e).toBeInstanceOf(BadRequestException);
        return (e as BadRequestException).getResponse() as {
          message: string[];
        };
      }
    };

    it('acepta filtros vacíos y un rango de fechas correcto', () => {
      expect(() => service.validar({}, HOY)).not.toThrow();
      expect(() =>
        service.validar({ llegada: HOY, salida: '2026-12-08' }, HOY),
      ).not.toThrow();
    });

    it('exige llegada y salida juntas', () => {
      expect(errores({ llegada: '2026-12-10' })).toMatchObject({
        message: ['llegada y salida deben enviarse juntas'],
      });
      expect(errores({ salida: '2026-12-10' })).toMatchObject({
        message: ['llegada y salida deben enviarse juntas'],
      });
    });

    it('rechaza fechas que no existen en el calendario', () => {
      expect(
        errores({ llegada: '2027-02-30', salida: '2027-03-31' }),
      ).toMatchObject({ message: ['llegada no es una fecha válida'] });
      expect(
        errores({ llegada: '2027-04-01', salida: '2027-04-31' }),
      ).toMatchObject({ message: ['salida no es una fecha válida'] });
    });

    it('rechaza una llegada en el pasado', () => {
      expect(
        errores({ llegada: '2026-12-05', salida: '2026-12-07' }),
      ).toMatchObject({ message: ['llegada no puede ser una fecha pasada'] });
    });

    it('rechaza una salida igual o anterior a la llegada', () => {
      expect(
        errores({ llegada: '2026-12-10', salida: '2026-12-10' }),
      ).toMatchObject({ message: ['salida debe ser posterior a llegada'] });
    });

    it('rechaza precioMin mayor que precioMax, pero acepta iguales', () => {
      expect(errores({ precioMin: 300, precioMax: 200 })).toMatchObject({
        message: ['precioMin no puede ser mayor que precioMax'],
      });
      expect(() =>
        service.validar({ precioMin: 200, precioMax: 200 }, HOY),
      ).not.toThrow();
    });

    it('reúne todos los errores en una sola respuesta', () => {
      const r = errores({
        llegada: '2026-12-01',
        salida: '2026-11-30',
        precioMin: 9,
        precioMax: 1,
      }) as { message: string[] };
      expect(r.message).toHaveLength(3);
    });
  });

  describe('construirFiltro', () => {
    it('sin filtros no restringe nada', () => {
      expect(service.construirFiltro({})).toEqual({});
    });

    it('filtra por tipo y por capacidad mínima', () => {
      const w = service.construirFiltro({ tipoId: 3, huespedes: 4 });
      expect(w.id).toBe(3);
      expect(w.capacity).toMatchObject({ _type: 'moreThanOrEqual', _value: 4 });
    });

    it('usa Between cuando hay precio mínimo y máximo', () => {
      const w = service.construirFiltro({ precioMin: 100, precioMax: 300 });
      expect(w.baseRate).toMatchObject({
        _type: 'between',
        _value: [100, 300],
      });
    });

    it('usa solo el límite que se haya enviado', () => {
      expect(
        service.construirFiltro({ precioMin: 100 }).baseRate,
      ).toMatchObject({ _type: 'moreThanOrEqual', _value: 100 });
      expect(service.construirFiltro({ precioMax: 0 }).baseRate).toMatchObject({
        _type: 'lessThanOrEqual',
        _value: 0,
      });
    });
  });

  describe('contarDisponibles', () => {
    it('descuenta las habitaciones en mantenimiento', () => {
      expect(
        service.contarDisponibles([
          hab('DISPONIBLE'),
          hab('EN_LIMPIEZA'),
          hab('EN_MANTENIMIENTO'),
        ]),
      ).toBe(2);
    });

    it('devuelve 0 si el tipo no tiene habitaciones', () => {
      expect(service.contarDisponibles()).toBe(0);
    });
  });
});

describe('hoyEnColombia', () => {
  it('usa la zona horaria de Bogotá (UTC-5)', () => {
    // 6 dic 03:00 UTC = 5 dic 22:00 en Colombia
    expect(hoyEnColombia(new Date('2026-12-06T03:00:00Z'))).toBe('2026-12-05');
    expect(hoyEnColombia(new Date('2026-12-06T05:00:00Z'))).toBe('2026-12-06');
  });

  it('sin argumentos devuelve la fecha actual con formato AAAA-MM-DD', () => {
    expect(hoyEnColombia()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
