# Contrato de API del backend

## Alertas públicas

`GET /api/alertas/publicas` admite acceso anónimo de solo lectura. Responde `200` con `{ "alertas": [...] }`. Cada alerta incluye únicamente `sector` (nombre), `rio`, `color` (`roja`, `naranja` o `amarilla`), `nivel` (lectura en metros como cadena decimal) y `creada_en` (fecha de emisión en UTC ISO-8601).

Devuelve hasta 100 alertas activas, de la más reciente a la más antigua. En caso de empate se prioriza la registrada al último. No admite filtros ni paginación por consulta. Si no hay coincidencias, devuelve `{ "alertas": [] }`.

`GET /api/alertas?activa=true` conserva su contrato y requiere autenticación.

## Estadísticas

Las fechas de respuesta se serializan como instantes UTC ISO-8601 (`Z`). `medido_en` conserva milisegundos (`DATETIME(3)`) y el POST/GET de lecturas representa el mismo instante. Los campos `creado_en`, `actualizado_en`, `atendido_en` y `creada_en` son TIMESTAMP y se convierten de la zona de sesión a UTC. `medido_en` y `resumen[].ultima_lectura` representan el DATETIME almacenado en UTC. `niveles[].fecha` es una fecha de calendario (`YYYY-MM-DD`).

`GET /api/lecturas` acepta `rio`, `sectorId`, `desde` y `hasta`; `sectorId` devuelve únicamente lecturas de ese sector y una coincidencia inexistente devuelve `[]`. Las lecturas sin sector solo aparecen cuando no se aplica ese filtro.

`GET /api/estadisticas` requiere autenticación y rol `admin`. Las solicitudes sin token responden `401`; `vecino`, `brigadista` y `pm_qa` responden `403`.

Los reportes pueden ser listados, consultados y revisados junto con su historial por `admin`, `brigadista` y `vecino` (el vecino únicamente ve sus propios reportes). `pm_qa` no tiene acceso operativo a listado, detalle ni atenciones. Solo `vecino` crea reportes y solo `brigadista` cambia estados.

Los filtros opcionales `rio` y `sectorId` afectan únicamente `resumen`, `niveles` y `lecturasRecientes`. Los agregados operativos de reportes, alertas y atenciones se calculan globalmente. Si no hay coincidencias, esas colecciones devuelven `[]` y los agregados globales se conservan.

`lecturasRecientes` devuelve como máximo las últimas 15 lecturas individuales por río, ordenadas de forma determinista por `medido_en DESC, id DESC`. `promedioAtencionPorTipo` usa el promedio hasta la primera atención de cada tipo. `reportesPorTipoEstado` conserva el cruce tipo/estado para el consumo del frontend.

La aplicación configura la sesión MySQL con `DB_TIME_ZONE` (por defecto `-05:00`, equivalente a Lima sin horario de verano). “Atendidos hoy” usa `CURRENT_DATE` en esa zona. QA debe validar atenciones inmediatamente antes y después de medianoche en la zona elegida.

## Flujo de entrega

El preflight CORS responde `204` y `Access-Control-Allow-Origin` únicamente para orígenes declarados en `CORS_ORIGINS` separados por comas. En despliegues same-origin se deja vacío.

Cada tarea se trabaja en su rama `feature/*`, se prueba sobre MySQL 8 limpio, se vincula a su issue y se envía mediante un Pull Request hacia `develop`. La revisión de código y QA deben completarse antes de integrar el PR.
