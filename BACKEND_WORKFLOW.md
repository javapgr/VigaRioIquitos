# Backend Workflow

## Reglas de entrega

Cada funcionalidad se implementa en su propia rama y se publica con un commit propio en español. No subir una tarea a otra rama ni mezclar funcionalidades.

| Rama | Tarea |
|---|---|
| `feature/database-schema` | BE-01 · Base de datos MySQL |
| `feature/auth-api` | BE-02 · Autenticación JWT |
| `feature/alert-engine` | BE-03 · Sectores y alertas |
| `feature/reports-api` | BE-04 · Gestión de reportes |
| `feature/statistics-api` | BE-05 · Estadísticas |

## Flujo por tarea

1. Trabajar en la rama específica de la tarea.
2. Implementar y probar únicamente esa funcionalidad.
3. Revisar criterios de aceptación y ejecutar `npm test`.
4. Crear un commit convencional en español.
5. Subir el commit a la misma rama de la tarea.
6. Crear un Pull Request hacia `develop`.
7. Vincular el Pull Request con su Issue correspondiente.
8. Avisar al code manager para la revisión de código y las pruebas QA.
9. Integrar únicamente después de la aprobación correspondiente.

Mientras una tarea está en revisión, se puede continuar en otra rama solo si la siguiente tarea no depende de cambios que aún estén pendientes de aprobación.

Ejemplo:

```powershell
git switch feature/alert-engine
git pull --ff-only origin feature/alert-engine
npm test
git add api/src/
git commit -m "feat(alertas): implementar motor de alertas"
git push origin feature/alert-engine
```

Después se abre el Pull Request hacia `develop`, se vincula el Issue y se avisa al code manager. La revisión y QA son obligatorias antes de integrar.

## Referencia

El detalle completo de arquitectura y criterios también está en [README.md](README.md).

## Evidencia para revisión y QA

Cada Pull Request debe incluir el SHA probado, comandos ejecutados y resultado.
Para cambios de base de datos se debe indicar la versión de MySQL, ejecutar en
orden `01_schema.sql`, `02_seed.sql` y `03_views.sql`, e informar conteos y
consultas de verificación. Los casos que no puedan ejecutarse por falta de
MySQL, Docker u otro servicio deben quedar identificados como pendientes, sin
presentarse como pruebas exitosas.

Los contratos de error, filtros, permisos y unidad de lectura deben mantenerse
documentados antes de que Frontend dependa de ellos. Los cambios de contrato
requieren actualizar las pruebas y la documentación en el mismo Pull Request.

