import { InitInventario1764800000000 } from './1764800000000-init-inventario.js';
import { Usuarios1765100000000 } from './1765100000000-usuarios.js';

/**
 * Lista ordenada de migraciones. Cada migración nueva se agrega al final.
 * Regla: solo cambios compatibles hacia atrás (agregar tablas/columnas,
 * nunca borrar o renombrar en la misma versión).
 */
export const MIGRATIONS = [InitInventario1764800000000, Usuarios1765100000000];
