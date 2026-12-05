# Plan de trabajo día por día (4 al 15 de diciembre)

- **A** = integrante A (dueño del repositorio).
- **B** = integrante B (compañero).
- Cada tarea = **1 issue → 1 rama → commits → 1 PR revisada por el otro → merge a `main`**.
- Cada día los dos hacen commits, así queda evidencia diaria de ambos en el historial.

## Rutina diaria (los dos)

```powershell
git checkout main
git pull
git checkout -b <rama-del-día>
# ... trabajo / aplicar el parche del día ...
git add .
git commit -m "<mensaje del día>"
git push -u origin <rama-del-día>
```

Después, en GitHub:

1. Abrir el **PR** con `Closes #<issue>` en la descripción.
2. El otro integrante lo **revisa y aprueba**.
3. Hacer **Squash and merge** o **Merge**.

**Orden dentro del día:** primero se hace merge del PR de A y luego el de B, salvo que el día diga otra cosa. B siempre hace `git pull` de `main` antes de crear su rama.

---

| Día | Fecha | A: tarea / rama / commit | B: tarea / rama / commit | Hito |
|---|---|---|---|---|
| 1 | Jue 4 dic | Estructura del monorepo, backend NestJS, PostgreSQL con migración y semilla (3 tipos, 15 habitaciones), `/health`, `/version`, logs JSON, ESLint · rama `main` (commit inicial) · `chore: estructura inicial y backend base` | Frontend Angular base: layout, versión y commit en el pie de página, ESLint · `feat/frontend-base` · `feat(frontend): base angular con layout y version` | Repo creado |
| 2 | Vie 5 dic | CI: `ci.yml` con trabajos paralelos (lint, unit, e2e con Postgres, frontend) y protección de `main` · `ci/pipeline` · `ci: pipeline con trabajos paralelos` | **RF-01** API catálogo con filtros (fechas, huéspedes, tipo, precio) y pruebas · `feat/rf01-catalogo-api` · `feat(catalogo): endpoint de tipos con filtros` | |
| 3 | Sáb 6 dic | **RF-04** API inventario: CRUD de tipos y habitaciones, estado operativo, pruebas · `feat/rf04-inventario-api` · `feat(inventario): crud de tipos y habitaciones` | **RF-01** pantalla de catálogo con filtros · `feat/rf01-catalogo-ui` · `feat(catalogo): pantalla con filtros` | 🏷️ **v0.1.0 = Entrega 1** |
| 4 | Dom 7 dic | **RF-08** usuarios, login JWT, roles y guards (API) y pantalla de login · `feat/rf08-auth` · `feat(auth): login jwt por rol` | **RF-04** pantalla de administración del inventario · `feat/rf04-inventario-ui` · `feat(inventario): pantalla de administracion` | |
| 5 | Lun 8 dic | **RF-03** API de reservas: validaciones, total con temporada alta, código único, estados, cancelación 48 h · `feat/rf03-reservas-api` · `feat(reservas): crear y cancelar reservas` | **RF-02** disponibilidad por rango y calendario mensual (API y pantalla) · `feat/rf02-disponibilidad` · `feat(disponibilidad): habitaciones libres y calendario` | |
| 6 | Mar 9 dic | Dockerfile por etapas, `compose.yaml` completo, `release.yml`, `CHANGELOG.md` · `build/docker-release` · `build: dockerfile, compose y release` | **RF-03** pantallas: reservar, mis reservas, cancelar · `feat/rf03-reservas-ui` · `feat(reservas): pantallas de reserva` | 🏷️ **v0.2.0 = Entrega 2** |
| 7 | Mié 10 dic | **RF-09** concurrencia: restricción en BD y prueba automática · `feat/rf09-concurrencia` · `feat(reservas): evitar doble reserva concurrente` | **RF-05** dotación: existencias, minibar y alertas (API y pantalla) · `feat/rf05-dotacion` · `feat(dotacion): existencias y consumos de minibar` | |
| 8 | Jue 11 dic | Despliegue continuo: `deploy.yml` (GHCR, Render, Neon, smoke test y frontend) · `ci/deploy` · `ci: despliegue continuo en render` | **RF-06** recepción: check-in, check-out, cambio de habitación, cuenta en PDF · `feat/rf06-recepcion` · `feat(recepcion): check-in, check-out y cuenta pdf` | URL pública |
| 9 | Vie 12 dic | `/metrics`, `rollback.yml`, monitor externo · `feat/operacion` · `feat(ops): metricas y rollback` | **RF-07** panel administrativo · `feat/rf07-panel` · `feat(panel): ocupacion, ingresos y reservas por estado` | 🏷️ **v0.3.0 = Entrega 3** |
| 10 | Sáb 13 dic | Pruebas e2e completas y cobertura ≥ 70 % · `test/cobertura` · `test: e2e y cobertura de ramas` | Pulido de la interfaz, pruebas del frontend y corrección de errores · `fix/ui-pulido` · `fix(ui): ...` | |
| 11 | Dom 14 dic | README final (URL, cómo se entrega una versión, IA) · `docs/readme` · `docs: readme final` | CHANGELOG, guion de la sustentación · `docs/sustentacion` · `docs: guion de sustentacion` | 🏷️ **v1.0.0** |
| 12 | Lun 15 dic | **ENTREGA**: verificar la URL pública, subir el enlace al campus | Ensayo de la sustentación (20 min) | ✅ |

## Cómo se crea una etiqueta de entrega (lo hace A, desde `main` actualizado)

```powershell
git checkout main
git pull
git tag -a v0.1.0 -m "Entrega 1"
git push origin v0.1.0
```

## Reparto para la sustentación (cada uno explica lo suyo y conoce lo del otro)

| A | B |
|---|---|
| Backend base, BD y migraciones | Frontend base |
| CI/CD, Docker, releases y despliegue | Catálogo (RF-01) |
| Inventario API (RF-04) | Inventario UI (RF-04) |
| Auth JWT (RF-08) | Disponibilidad (RF-02) |
| Reservas API (RF-03) | Reservas UI (RF-03) |
| Concurrencia (RF-09) | Dotación (RF-05) |
| Métricas y rollback | Recepción y PDF (RF-06) |
| | Panel admin (RF-07) |
