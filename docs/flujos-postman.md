# Flujos manuales para Postman

## Flujo 1: acceso por roles

1. Hacer `POST /auth/login` con `admin@clinica.test`.
2. Guardar el token como variable `token`.
3. Crear un usuario medico.
4. Cambiar el token por recepcion.
5. Intentar crear usuario y comprobar que devuelve `403 Forbidden`.

## Flujo 2: cita y consulta

1. Login como recepcion.
2. Crear paciente.
3. Crear cita para el medico.
4. Confirmar cita.
5. Login como medico.
6. Registrar consulta usando el `appointmentId`.
7. Confirmar que la cita queda completada.

## Flujo 3: regla de expediente medico

1. Login como medico.
2. Intentar ver un paciente sin cita con ese medico.
3. Debe responder `403 Forbidden`.
4. Crear y confirmar una cita con ese medico.
5. Volver a consultar el expediente.
6. Debe permitir acceso.

## Flujo 4: recetas e inventario

1. Login como enfermera o admin.
2. Crear medicamento con stock y stock minimo.
3. Login como medico.
4. Crear receta asociada a una consulta.
5. Verificar que el stock baja.
6. Consultar `GET /inventory/alerts` si queda bajo el stock minimo.

