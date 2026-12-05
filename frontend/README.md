# Hotel Bahía: frontend (Angular 22)

```powershell
npm install
npm start        # http://localhost:4200 (necesita el backend en http://localhost:3000)
npm run lint     # ESLint (angular-eslint)
npm test         # Pruebas con Vitest
npm run build    # Compilación de producción en dist/
```

- La URL de la API está en `src/environments/` (`environment.development.ts` para `npm start`).
- El pie de página muestra la versión y el commit de la web y de la API (`GET /version`).
  En CI el commit se inyecta con `ng build --define "GIT_COMMIT='<sha>'"`; en local aparece `local`.
