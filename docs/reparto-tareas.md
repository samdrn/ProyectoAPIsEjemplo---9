# Reparto recomendado para 5 integrantes

## Integrante A: seguridad y usuarios

Responsable de:

- Modulo `auth`.
- Modulo `users`.
- Login con JWT.
- Roles `admin`, `medico`, `enfermera`, `recepcion`.
- Guards `JwtAuthGuard` y `RolesGuard`.
- Matriz de permisos.

Endpoints principales:

- `POST /auth/login`
- `GET /users`
- `POST /users`
- `PATCH /users/:id`

## Integrante B: pacientes e historial

Responsable de:

- Modulo `patients`.
- CRUD de pacientes.
- Datos personales.
- Enfermedades cronicas y alergias.
- Endpoint de historial clinico completo.
- Regla: medico solo ve pacientes con cita confirmada o completada.

Endpoints principales:

- `GET /patients`
- `POST /patients`
- `GET /patients/:id`
- `GET /patients/:id/clinical-history`

## Integrante C: agenda y citas

Responsable de:

- Modulo `appointments`.
- Agenda por medico.
- Confirmacion/cancelacion/completado.
- Validacion de disponibilidad.
- Regla: un medico no puede tener dos citas activas a la misma hora.

Endpoints principales:

- `GET /appointments`
- `POST /appointments`
- `PATCH /appointments/:id/status`

## Integrante D: consultas y recetas

Responsable de:

- Modulo `consultations`.
- Modulo `prescriptions`.
- Diagnostico CIE-10.
- Motivo, notas medicas y proxima cita sugerida.
- Recetas con dosis, frecuencia y duracion.
- Regla: no existe consulta sin cita confirmada previa.

Endpoints principales:

- `POST /consultations`
- `GET /consultations/patient/:patientId`
- `POST /prescriptions`
- `GET /prescriptions/consultation/:consultationId`

## Integrante E: inventario, pruebas y entrega

Responsable de:

- Modulo `inventory`.
- Medicamentos e insumos.
- Stock minimo.
- Movimientos de inventario.
- Pruebas unitarias y e2e.
- Swagger.
- Coleccion Postman.

Endpoints principales:

- `GET /inventory/medications`
- `POST /inventory/medications`
- `POST /inventory/medications/:id/stock`
- `GET /inventory/alerts`

## Orden sugerido de trabajo

1. Seguridad y usuarios.
2. Pacientes.
3. Citas.
4. Consultas.
5. Recetas e inventario.
6. Pruebas, Swagger y Postman.

## Consejo para el equipo

Antes de programar cada modulo, acuerden los nombres exactos de campos y endpoints. El mayor riesgo no es el codigo individual, sino que una persona cambie el contrato que otra ya esta usando.

