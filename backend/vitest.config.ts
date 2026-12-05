import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['src/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.ts'],
      // Se excluye lo que no tiene lógica (arranque, módulos, migraciones, DTOs)
      exclude: [
        'src/main.ts',
        'src/**/*.module.ts',
        'src/**/*.spec.ts',
        'src/database/**',
        'src/**/*.dto.ts',
        'src/**/*.entity.ts',
      ],
      // Requisito: cobertura de ramas >= 70 % en el backend
      thresholds: { branches: 70 },
    },
  },
});
