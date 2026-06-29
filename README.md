# Sistema de Clinica y Expedientes Medicos

API backend para gestionar una clinica privada: pacientes, agenda medica, consultas, recetas, inventario basico y control de acceso por rol.

## Stack elegido

- NestJS con TypeScript
- TypeORM con PostgreSQL
- JWT para autenticacion
- DTOs con `class-validator`
- Swagger/OpenAPI
- Jest y Supertest para pruebas

## Como ejecutar

1. Copia las variables:

```bash
cp .env.example .env
```

2. Instala dependencias:

```bash
pnpm install
```

Si no usan pnpm:

```bash
npm install
```

3. Levanta PostgreSQL con Docker:

```bash
docker compose up -d
```

Este comando crea dos bases:

- `clinica_expedientes`: base principal de desarrollo.
- `clinica_expedientes_test`: base para pruebas e2e.

Si ya tienen PostgreSQL instalado localmente, pueden omitir Docker y crear esas bases manualmente con las credenciales del archivo `.env`.

4. Levanta la API:

```bash
pnpm start:dev
```

5. Abre Swagger:

```text
http://localhost:3000/docs
```

## Variables de base de datos

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=clinica_user
DB_PASSWORD=clinica_password
DB_DATABASE=clinica_expedientes
DB_SYNCHRONIZE=true
DB_DROP_SCHEMA=false
DB_SSL=false
```

`DB_SYNCHRONIZE=true` es comodo para desarrollo universitario porque TypeORM crea las tablas automaticamente. En produccion deberia cambiarse a `false` y trabajar con migraciones.

## Usuarios iniciales

Con `SEED_ON_BOOTSTRAP=true`, el sistema crea estos usuarios:

| Rol | Correo | Password |
| --- | --- | --- |
| Admin | admin@clinica.test | Admin123! |
| Medico | medico@clinica.test | Medico123! |
| Enfermera | enfermera@clinica.test | Enfermera123! |
| Recepcion | recepcion@clinica.test | Recepcion123! |

## Modulos principales

- `auth`: login, JWT y estrategia de autenticacion.
- `users`: usuarios del sistema y roles.
- `patients`: datos personales e historial clinico.
- `appointments`: agenda, disponibilidad y estados de cita.
- `consultations`: registro medico con diagnostico CIE-10.
- `prescriptions`: recetas asociadas a consulta.
- `inventory`: medicamentos, insumos, stock minimo y movimientos.

## Division recomendada para 5 personas

1. Integrante A: autenticacion, usuarios, roles, guards y matriz de permisos.
2. Integrante B: pacientes e historial clinico cronologico.
3. Integrante C: agenda de citas, disponibilidad del medico y reglas de horarios.
4. Integrante D: consultas, diagnosticos CIE-10 y recetas medicas.
5. Integrante E: inventario, stock minimo, pruebas, Swagger y Postman.

Mi opinion: esta division es buena porque reparte el trabajo por modulos reales de NestJS. Cada persona puede trabajar en un modulo con sus DTOs, controller, service y tests. El punto mas delicado es coordinar bien las relaciones entre pacientes, citas, consultas e inventario; por eso conviene que el equipo acuerde primero los contratos de endpoints y no cambie nombres de campos sin avisar.

## Reglas de negocio cubiertas

- Un medico solo puede ver expedientes de pacientes con los que tiene o tuvo una cita confirmada o completada.
- No se puede registrar una consulta sin una cita confirmada previa.
- No se puede agendar un medico en el mismo horario si ya tiene una cita activa.
- Recepcion puede ver agenda y datos basicos, pero no el contenido completo del expediente clinico.
- Las recetas descuentan stock del medicamento cuando se registran.
- Inventario marca medicamentos bajo stock minimo.

## Comandos utiles

```bash
pnpm lint
pnpm test
pnpm test:e2e
pnpm test:cov
pnpm build
```

Para `pnpm test:e2e`, PostgreSQL debe estar levantado y debe existir la base `clinica_expedientes_test`.

## Entregables incluidos

- Codigo fuente completo.
- Documentacion Swagger en `/docs`.
- Coleccion Postman en `postman/Clinica API.postman_collection.json`.
- Matriz de permisos en `docs/matriz-permisos.md`.
- Guia de reparto en `docs/reparto-tareas.md`.
- Flujo sugerido de pruebas manuales en `docs/flujos-postman.md`.
