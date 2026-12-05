# 🌊 Hotel Bahía: Sistema de Gestión Hotelera

Proyecto final de **Desarrollo de Software II** (Universidad del Valle, sede Tuluá).

| Parte | Tecnología |
|---|---|
| Backend | NestJS 12 + TypeORM + PostgreSQL |
| Frontend | Angular 22 |
| Infraestructura | Docker, GitHub Actions, GHCR, Render y Neon |

- **URL pública:** _(se agrega el Día 8)_
- **Integrantes:** _(nombre 1)_, _(nombre 2)_

## Ejecutar en local

Requisitos: ver [docs/DEPENDENCIAS.md](docs/DEPENDENCIAS.md).

```bash
# 1. Base de datos (Docker)
docker compose up -d db

# 2. Backend → http://localhost:3000/health
cd backend
cp .env.example .env
npm install
npm run start:dev

# 3. Frontend → http://localhost:4200
cd frontend
npm install
npm start
```

Las migraciones y los datos semilla (3 tipos y 15 habitaciones) se aplican solos al arrancar el backend.

## Endpoints de operación

| Ruta | Para qué |
|---|---|
| `GET /health` | Estado de la API y de la base de datos |
| `GET /version` | Versión y commit en ejecución |

## Flujo de trabajo

Issue → rama (`feat/...`) → commits con [Conventional Commits](https://www.conventionalcommits.org/es/) → PR revisada por el otro integrante → merge a `main`.
El plan día por día está en [docs/PLAN.md](docs/PLAN.md).

## Uso de IA

Este proyecto se desarrolló con apoyo de **Claude (Anthropic)** como asistente de programación: generación de código base, configuración de CI/CD y documentación. Todo el código fue revisado por los integrantes, que pueden explicar cada archivo.
