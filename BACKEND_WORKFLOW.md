# Flujo de trabajo del Backend

Esta guía cubre cambios en la API Express y MySQL. La [presentación e instalación del proyecto](README.md), la [arquitectura](docs/ARCHITECTURE.md) y el [contrato API](docs/API_CONTRACT.md) se documentan por separado.

## Entrega por issue

1. Actualiza `develop` y crea una rama con el formato `<tipo>/<issue>-<descripcion>`. Mantén el alcance de un issue por rama y PR.
2. Implementa y prueba el cambio en la rama de trabajo. Revisa `git status` y `git diff --check` antes de preparar el commit. Si encuentras cambios ajenos, coordina antes de continuar.
3. Usa Conventional Commits en español. Publica la rama de trabajo y abre un PR hacia `develop` vinculado al issue.
4. Adjunta el SHA probado, los comandos, los resultados y las pruebas que quedaron pendientes. La integración requiere revisión de código y QA.

```text
feat(alertas): implementar motor de alertas
fix(reportes): leer los cambios antes de confirmar
docs(api): completar referencia del contrato REST
```

Mientras un PR está en revisión, el trabajo independiente puede continuar en otra rama.

## Áreas del Backend

| Área | Implementación y puntos de verificación |
| --- | --- |
| Base de datos | `db/` contiene esquema, datos semilla, vistas, migración y el [diagrama ER](db/ER_DIAGRAM.md). Al cambiar el esquema, verifica claves foráneas, índices, consultas y agregados en MySQL 8. |
| Identidad y permisos | El registro público crea vecinos. La API usa bcrypt y JWT Bearer, valida el rol en el servidor y rechaza a los usuarios desactivados. Mantén los secretos y hashes fuera de la documentación y de las respuestas. |
| Sectores, lecturas y alertas | Los cambios de sector requieren rol administrador. Guardar una lectura, desactivar alertas previas y generar nuevas alertas se hace en una transacción. La consulta pública solo entrega alertas activas; el listado de alertas autenticado conserva sus permisos. |
| Reportes y atenciones | Los vecinos consultan sus propios reportes e historial. Solo brigada puede cambiar el estado de `pendiente` a `en_atencion` y después a `atendido`. Un salto inválido devuelve `422`. El cambio de estado y su atención se guardan juntos. |
| Administración y estadísticas | La administración gestiona usuarios y sectores y consulta estadísticas. Comprueba el resumen por sector, las alertas por color, los reportes, los tiempos de atención y las series contra los datos de MySQL. |

La estructura de la API usa rutas, middleware, controladores, servicios y repositorios. Parametriza las consultas SQL y usa la misma conexión para iniciar, confirmar o revertir una transacción. Libera la conexión al terminar.

### Umbrales de alertas

La diferencia se calcula en metros como nivel medido menos cota del sector.

| Diferencia | Resultado |
| --- | --- |
| Mayor o igual a 0 | Roja |
| Desde −0,50 hasta menos de 0 | Naranja |
| Desde −1,00 hasta menos de −0,50 | Amarilla |
| Menor que −1,00 | Sin alerta |

## Pruebas y evidencia

Desde `api/`, ejecuta `npm ci` y `npm test`. Para incluir la integración, usa una base MySQL 8 temporal. Inicializa los scripts SQL de `db/` en orden, desde `01_schema.sql` hasta `04_migrations.sql`, configura las variables de [`api/.env.example`](api/.env.example) y habilita `RUN_DB_TESTS=true`.

```powershell
$env:RUN_DB_TESTS = 'true'
npm test
```

- Para permisos y validación, verifica los casos aplicables de `401`, `403` y `422`, además del aislamiento entre vecinos.
- Para lecturas y atenciones, prueba el rollback y comprueba que las escrituras relacionadas se reviertan juntas.
- Para cambios en MySQL, registra la versión utilizada y los conteos o consultas de comprobación pertinentes.
- Para cambios de interfaz, actualiza los filtros, permisos, unidades o formatos afectados en el [contrato API](docs/API_CONTRACT.md) y ajusta las pruebas.

Consulta la [guía de pruebas](tests/README.md) para ejecutar también los casos del navegador.
