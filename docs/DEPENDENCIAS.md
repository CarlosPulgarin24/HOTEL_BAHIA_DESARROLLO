# Dependencias del proyecto: Hotel Bahía

Guía para dejar el computador listo. **Los dos integrantes** deben tener todo esto instalado.
Sistema probado: Windows 11 con PowerShell.

---

## 1. Programas que se instalan a mano

| # | Programa | Versión probada | Descarga | Para qué |
|---|---|---|---|---|
| 1 | **Node.js** (incluye npm) | 26.x (mínimo 24.15) | https://nodejs.org | Ejecutar backend y frontend |
| 2 | **Git** | 2.5x | https://git-scm.com/download/win | Control de versiones |
| 3 | **Docker Desktop** | 29.x | https://www.docker.com/products/docker-desktop | PostgreSQL local, imagen del backend y Compose |
| 4 | **Visual Studio Code** | reciente | https://code.visualstudio.com | Editor |
| 5 | **PostgreSQL** *(opcional)* | 17 / 18 | https://www.postgresql.org/download/windows | Solo si no quieres usar el de Docker |
| 6 | **GitHub CLI** *(opcional)* | reciente | https://cli.github.com | Crear PRs e issues desde la terminal |

Comprueba que todo quedó instalado (en una terminal **nueva**):

```powershell
node -v
npm -v
git --version
docker --version
```

## 2. Herramientas globales de npm

```powershell
npm install -g @angular/cli@22 @nestjs/cli@12
```

Para comprobarlo: `ng version` y `nest --version`.

> Si PowerShell dice que *la ejecución de scripts está deshabilitada*, ejecuta una sola vez:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

## 3. Extensiones de VS Code

Al abrir la carpeta del proyecto, VS Code las sugiere solo (archivo `.vscode/extensions.json`). También se pueden instalar de una vez:

```powershell
code --install-extension angular.ng-template
code --install-extension dbaeumer.vscode-eslint
code --install-extension esbenp.prettier-vscode
code --install-extension ms-azuretools.vscode-docker
code --install-extension humao.rest-client
code --install-extension vivaxy.vscode-conventional-commits
code --install-extension eamodio.gitlens
code --install-extension github.vscode-github-actions
code --install-extension github.vscode-pull-request-github
```

| Extensión | Para qué |
|---|---|
| Angular Language Service | Autocompletado en las plantillas de Angular |
| ESLint | Muestra los errores de lint mientras escribes |
| Prettier | Formato automático del código |
| Docker | Ver contenedores e imágenes |
| REST Client | Probar la API con archivos `.http` |
| Conventional Commits | Ayuda a escribir mensajes `feat:`, `fix:`… |
| GitLens | Ver quién cambió cada línea |
| GitHub Actions / Pull Requests | Ver el CI y revisar PRs desde VS Code |

## 4. Configurar Git (una sola vez por computador)

```powershell
git config --global user.name "Tu Nombre Apellido"
git config --global user.email "el-correo-de-tu-cuenta-de-github@ejemplo.com"
git config --global core.autocrlf false
git config --global init.defaultBranch main
```

> ⚠️ El correo **debe ser el mismo de tu cuenta de GitHub**. Si no, tus commits no cuentan como tuyos en el historial, y el historial es la evidencia de quién hizo qué.

## 5. Dependencias de cada proyecto (se instalan con `npm install`)

No hay que instalarlas una por una: basta con `npm install` dentro de `backend/` y de `frontend/`. Esta es la lista de lo que trae cada uno.

### Backend (`backend/package.json`)

| Paquete | Uso |
|---|---|
| `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express` | Framework NestJS |
| `@nestjs/config` | Variables de entorno (`.env`) |
| `@nestjs/typeorm`, `typeorm`, `pg` | Conexión a PostgreSQL, entidades y migraciones |
| `@nestjs/jwt`, `bcryptjs` | Inicio de sesión con JWT y contraseñas cifradas (RF-08) |
| `class-validator`, `class-transformer` | Validación de los datos que llegan a la API |
| `nestjs-pino`, `pino`, `pino-http` | Registros (logs) en formato JSON |
| `prom-client` | Endpoint `/metrics` |
| `pdfkit` *(Día 8)* | Cuenta del huésped en PDF (RF-06) |
| **Desarrollo:** `vitest`, `@vitest/coverage-v8`, `supertest`, `@nestjs/testing` | Pruebas unitarias, e2e y cobertura |
| **Desarrollo:** `eslint`, `typescript-eslint`, `@eslint/js`, `globals` | ESLint |
| **Desarrollo:** `typescript`, `@nestjs/cli`, `prettier` | Compilación y formato |

### Frontend (`frontend/package.json`)

| Paquete | Uso |
|---|---|
| `@angular/*` (core, common, router, forms…) | Framework Angular 22 |
| `rxjs` | Peticiones HTTP reactivas |
| **Desarrollo:** `@angular/cli`, `@angular/build` | Compilar y servir |
| **Desarrollo:** `vitest`, `jsdom` | Pruebas del frontend |
| **Desarrollo:** `angular-eslint`, `eslint`, `typescript-eslint` | ESLint |

## 6. Primer arranque (verificar que todo funciona)

```powershell
git clone https://github.com/CarlosPulgarin24/HOTEL_BAHIA_DESARROLLO.git
cd HOTEL_BAHIA_DESARROLLO
docker compose up -d db

cd backend
copy .env.example .env
npm install
npm run lint
npm test
npm run start:dev
```

Abre http://localhost:3000/health. Debe mostrar `{"status":"ok","db":"up"}`.

En **otra** terminal:

```powershell
cd frontend
npm install
npm start
```

Abre http://localhost:4200. En el pie de página se ven la versión de la web y la de la API.

## 7. Cuentas en la nube (gratis, se usan desde el Día 8)

| Servicio | Para qué | Quién la crea |
|---|---|---|
| **GitHub** | Repositorio, Actions y GHCR (imágenes Docker) | Los dos |
| **Render** (render.com) | Backend en la nube | Integrante A |
| **Neon** (neon.tech) | PostgreSQL en la nube | Integrante A |
| **UptimeRobot** (uptimerobot.com) | Monitor externo de disponibilidad | Integrante A |

> 🔐 Las contraseñas, la URL de Neon, el `JWT_SECRET` y el *deploy hook* de Render **solo** van en *GitHub → Settings → Secrets* y en las variables de entorno de Render. **Nunca** en el código.
