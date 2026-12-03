# Contrato de API del backend

## Estadísticas

`GET /api/estadisticas` requiere autenticación y rol `admin`. Las solicitudes sin token responden `401`; `vecino`, `brigadista` y `pm_qa` responden `403`.

Los filtros opcionales `rio` y `sectorId` afectan únicamente `resumen`, `niveles` y `lecturasRecientes`. Los agregados operativos de reportes, alertas y atenciones se calculan globalmente. Si no hay coincidencias, esas colecciones devuelven `[]` y los agregados globales se conservan.

`lecturasRecientes` devuelve como máximo las últimas 15 lecturas individuales por río, ordenadas de forma determinista por `medido_en DESC, id DESC`. `promedioAtencionPorTipo` usa el promedio hasta la primera atención de cada tipo. `reportesPorTipoEstado` conserva el cruce tipo/estado para el consumo del frontend.

La expresión “atendidos hoy” usa `CURRENT_DATE` de MySQL; por tanto, la fecha operativa corresponde a la zona horaria configurada en el servidor MySQL 8.

## Flujo de entrega

Cada tarea se trabaja en su rama `feature/*`, se prueba sobre MySQL 8 limpio, se vincula a su issue y se envía mediante un Pull Request hacia `develop`. La revisión de código y QA deben completarse antes de integrar el PR.
