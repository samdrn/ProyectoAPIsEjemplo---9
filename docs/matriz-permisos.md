# Matriz de permisos

| Recurso / Accion | Admin | Medico | Enfermera | Recepcion |
| --- | --- | --- | --- | --- |
| Login | Si | Si | Si | Si |
| Crear usuarios | Si | No | No | No |
| Ver usuarios | Si | No | No | No |
| Crear pacientes | Si | No | Si | Si |
| Ver datos basicos de pacientes | Si | Si* | Si | Si |
| Ver expediente clinico completo | Si | Si* | Si | No |
| Editar pacientes | Si | No | Si | Si |
| Crear citas | Si | No | Si | Si |
| Ver agenda | Si | Si** | Si | Si |
| Cambiar estado de cita | Si | Medico: completar | Si | Si |
| Registrar consulta | Si | Si* | No | No |
| Crear receta | Si | Si* | No | No |
| Ver inventario | Si | Si | Si | No |
| Crear/editar medicamentos | Si | No | Si | No |
| Ajustar stock | Si | No | Si | No |

Notas:

- `Si*`: el medico solo puede acceder si el paciente tiene o tuvo una cita confirmada/completada con el.
- `Si**`: el medico ve principalmente su agenda; admin, enfermera y recepcion pueden filtrar por medico o fecha.

