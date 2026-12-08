import { routes } from './app.routes';

describe('rutas', () => {
  it('la administración del inventario está protegida por rol', () => {
    const ruta = routes.find((r) => r.path === 'admin/inventario');
    expect(ruta?.canActivate).toHaveLength(1);
  });
});
