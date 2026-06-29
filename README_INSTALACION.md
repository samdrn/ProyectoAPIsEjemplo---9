# Guia de instalacion y ejecucion desde cero

Este archivo resume todo lo necesario para instalar, ejecutar y probar el proyecto `clinica-expedientes-api` desde cero.

## 1. Programas que necesitas instalar

Instala estos programas en tu computadora:

- Node.js 20 o superior. Recomendado: Node.js LTS.
- pnpm. El proyecto esta preparado para pnpm `11.7.0`.
- Docker Desktop, para levantar PostgreSQL facilmente.
- Postman, opcional, para probar la coleccion incluida.
- Git, opcional, para manejar versiones del proyecto.

Comprobar versiones:

```bash
node --version
pnpm --version
docker --version
docker compose version
```

Si no tienes pnpm:

```bash
npm install -g pnpm
```

## 2. Entrar a la carpeta del proyecto

Desde la carpeta donde esta el proyecto:

```bash
cd outputs/clinica-expedientes-api
```

Si estas usando la ruta completa en Windows:

```powershell
cd C:\Users\samum\Documents\Codex\2026-06-27\pue\outputs\clinica-expedientes-api
```

## 3. Instalar dependencias

Comando recomendado:

```bash
pnpm install
```

Alternativa si el equipo no usa pnpm:

```bash
npm install
```

## 4. Dependencias usadas por el proyecto

Estas dependencias se instalan automaticamente con `pnpm install`.

Dependencias principales:

```bash
@nestjs/common
@nestjs/config
@nestjs/core
@nestjs/jwt
@nestjs/passport
@nestjs/platform-express
@nestjs/swagger
@nestjs/typeorm
bcryptjs
class-transformer
class-validator
passport
passport-jwt
pg
reflect-metadata
rxjs
typeorm
```

Dependencias de desarrollo y pruebas:

```bash
@eslint/eslintrc
@eslint/js
@nestjs/cli
@nestjs/schematics
@nestjs/testing
@types/bcryptjs
@types/express
@types/jest
@types/node
@types/passport-jwt
@types/supertest
eslint
eslint-config-prettier
eslint-plugin-prettier
jest
prettier
source-map-support
supertest
ts-jest
ts-loader
ts-node
tsconfig-paths
typescript
typescript-eslint
```

Si tuvieras que instalar las dependencias manualmente desde cero, serian estos comandos:

```bash
pnpm add @nestjs/common @nestjs/config @nestjs/core @nestjs/jwt @nestjs/passport @nestjs/platform-express @nestjs/swagger @nestjs/typeorm bcryptjs class-transformer class-validator passport passport-jwt pg reflect-metadata rxjs typeorm
```

```bash
pnpm add -D @eslint/eslintrc @eslint/js @nestjs/cli @nestjs/schematics @nestjs/testing @types/bcryptjs @types/express @types/jest @types/node @types/passport-jwt @types/supertest eslint eslint-config-prettier eslint-plugin-prettier jest prettier source-map-support supertest ts-jest ts-loader ts-node tsconfig-paths typescript typescript-eslint
```

## 5. Configurar variables de entorno

Copia el archivo de ejemplo:

PowerShell:

```powershell
Copy-Item .env.example .env
```

Git Bash, Linux o macOS:

```bash
cp .env.example .env
```

Variables principales:

```env
PORT=3000
JWT_SECRET=cambiar_este_secreto_en_produccion
JWT_EXPIRES_IN=8h
SEED_ON_BOOTSTRAP=true
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=clinica_user
DB_PASSWORD=clinica_password
DB_DATABASE=clinica_expedientes
DB_SYNCHRONIZE=true
DB_DROP_SCHEMA=false
DB_SSL=false
```

## 6. Levantar PostgreSQL con Docker

El proyecto incluye `docker-compose.yml`, asi que puedes levantar PostgreSQL con:

```bash
docker compose up -d
```

Verificar que el contenedor este corriendo:

```bash
docker compose ps
```

Ver logs de PostgreSQL:

```bash
docker compose logs postgres
```

Apagar la base de datos:

```bash
docker compose down
```

Apagar y borrar el volumen de datos:

```bash
docker compose down -v
```

El contenedor crea:

- Base principal: `clinica_expedientes`
- Base de pruebas: `clinica_expedientes_test`
- Usuario: `clinica_user`
- Password: `clinica_password`
- Puerto: `5432`

## 7. Ejecutar la API

Modo desarrollo:

```bash
pnpm start:dev
```

Modo normal:

```bash
pnpm start
```

Compilar:

```bash
pnpm build
```

Ejecutar version compilada:

```bash
pnpm start:prod
```

## 8. Abrir Swagger

Con la API levantada, abre:

```text
http://localhost:3000/docs
```

## 9. Usuarios iniciales

Si `SEED_ON_BOOTSTRAP=true`, se crean estos usuarios:

| Rol | Correo | Password |
| --- | --- | --- |
| Admin | admin@clinica.test | Admin123! |
| Medico | medico@clinica.test | Medico123! |
| Enfermera | enfermera@clinica.test | Enfermera123! |
| Recepcion | recepcion@clinica.test | Recepcion123! |

## 10. Probar con Postman

Importa esta coleccion en Postman:

```text
postman/Clinica API.postman_collection.json
```

Variable base:

```text
baseUrl = http://localhost:3000
```

Primero ejecuta `Auth - Login Admin`, copia el `accessToken` y guardalo en la variable `token`.

## 11. Comandos de pruebas

Pruebas unitarias:

```bash
pnpm test
```

Pruebas con cobertura:

```bash
pnpm test:cov
```

Pruebas e2e:

```bash
pnpm test:e2e
```

Importante: para `pnpm test:e2e`, PostgreSQL debe estar levantado con `docker compose up -d`.

## 12. Comandos utiles del proyecto

```bash
pnpm lint
pnpm format
pnpm build
pnpm start:dev
pnpm test
pnpm test:e2e
pnpm test:cov
```

## 13. Orden recomendado para ejecutar desde cero

```bash
cd outputs/clinica-expedientes-api
pnpm install
Copy-Item .env.example .env
docker compose up -d
pnpm start:dev
```

Luego abrir:

```text
http://localhost:3000/docs
```

## 14. Problemas comunes

Si el puerto `5432` ya esta ocupado, probablemente ya tienes PostgreSQL corriendo. Puedes cambiar el puerto en `docker-compose.yml` o detener el servicio local.

Si la API no conecta a PostgreSQL, revisa que `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD` y `DB_DATABASE` coincidan con `.env`.

Si quieres reiniciar la base desde cero:

```bash
docker compose down -v
docker compose up -d
pnpm start:dev
```

