# QA-BE-002 — Informe final de pruebas automatizadas

## Base y alcance

- Rama correctiva local: `feature/qa-be-002-final`
- SHA base: `7d4ac9db260aa92adee3ca9a0d4ca1a4430be55f`
- Frontend, `main`, `develop` y GitHub Projects: sin modificaciones.
- No se creó commit, push, PR ni merge.
- Base utilizada: MySQL 8 inicializada con `db/01_schema.sql`, `db/02_seed.sql` y `db/03_views.sql`.
- Configuración: `RUN_DB_TESTS=true`, `DB_TIME_ZONE=-05:00`, MySQL publicado en `127.0.0.1:3310`.

## Archivos modificados

- `api/tests/qa-be-002.test.js`: nueva suite de integración real con Vitest, Supertest y MySQL.
- `api/tests/integration.test.js`: fixture de credenciales reproducible para evitar carrera entre suites.
- `docs/qa/BACKEND_TESTING_FINAL.md`: este informe.

## Cobertura QA-BE-002

| Área | Casos versionados | Evidencia |
|---|---|---|
| Seguridad | revocación de token previo, login rechazado tras desactivación, registro concurrente `201/409` y una sola fila | HTTP + SQL |
| Permisos | admin, vecino, brigadista y `pm_qa` mediante las suites existentes y la suite QA | HTTP |
| Lecturas | historial con `sector_id NULL`, alertas de otros sectores conservadas | HTTP + SQL |
| Reportes | aislamiento entre vecinos, transición válida e inválida | HTTP + SQL |
| Atenciones | bloqueo liberado tras `422`, rollback de transición y conservación de estado/historial | HTTP + SQL; trigger MySQL condicional y aislado |
| Estadísticas | límite 15 por río, desempate por `id`, promedio por tipo, cruce tipo/estado y filtro sin coincidencias | respuesta comparada con consultas SQL independientes |
| Fecha operativa | sesión MySQL verificada en `-05:00`; `CURRENT_DATE` y “hoy” usan la zona configurada | `@@session.time_zone` + contrato |

Cada caso usa correos únicos. La suite elimina sus usuarios y reportes temporales; el trigger de rollback solo falla cuando recibe el marcador `QA-FAIL-ROLLBACK` y se elimina al finalizar.

## Ejecuciones

Comando base:

```text
RUN_DB_TESTS=true npm test -- --run
```

Resultados sobre base limpia:

- Orden normal: **21/21 aprobadas**, 4 archivos.
- Shuffle seed `1010`: **21/21 aprobadas**, 4 archivos.
- Shuffle seed `2026`: **21/21 aprobadas**, 4 archivos.
- Shuffle seed `777`: **21/21 aprobadas**, 4 archivos.

## Evidencia SQL y HTTP

- Desactivación: `PATCH /api/usuarios/:id` devuelve `200`; el token anterior y `POST /api/auth/login` devuelven `401`.
- Concurrente: las respuestas ordenadas son `[201, 409]`; `SELECT COUNT(*)` devuelve `1`.
- Lectura sin sector: `GET /api/lecturas?rio=Amazonas` devuelve la lectura creada con `sector_id IS NULL`.
- Estadísticas: `lecturasRecientes` se compara fila por fila con `ORDER BY medido_en DESC, id DESC LIMIT 15`; promedios y cruce tipo/estado se comparan con SQL independiente.
- Zona operativa: `SELECT @@session.time_zone` devuelve `-05:00` en una conexión real del pool.

## Defecto encontrado y corrección

La primera ejecución shuffle reveló que el trigger temporal de rollback afectaba una transición de otra suite porque Vitest ejecuta archivos en paralelo. Se corrigió el fixture: el trigger solo lanza error para el comentario exclusivo `QA-FAIL-ROLLBACK`, evitando contaminación entre pruebas sin debilitar la aserción de rollback.

## Pendientes reales

No quedan pendientes de automatización para los escenarios definidos en QA-BE-002. La decisión de publicar el PR hacia `develop` y realizar la integración continúa correspondiendo al flujo de revisión del code manager.

## Veredicto

**QA-BE-002 automatizado y aprobado para retest**, condicionado a revisar el diff de la rama correctiva y a que el entorno CI use MySQL 8 con `DB_TIME_ZONE=-05:00`.
