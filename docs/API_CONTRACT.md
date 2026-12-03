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

## Referencia HTTP

Todas las rutas de la tabla llevan el prefijo `/api`. Los cuerpos son JSON. Las rutas autenticadas reciben `Authorization: Bearer <token>`. El JWT dura dos horas por defecto y el servidor comprueba que el usuario siga activo y usa su rol vigente. Los campos de entrada marcados con `?` son opcionales.

| Método y ruta | Acceso | Entrada | Respuesta de éxito |
| --- | --- | --- | --- |
| `GET /health` | Público | — | `200 { estado: "ok" }` |
| `POST /auth/registro` | Público | `{ nombre, email, password }` | `201 { usuario, token }`; crea un vecino |
| `POST /auth/login` | Público | `{ email, password }` | `200 { usuario, token }` |
| `GET /auth/perfil` | Autenticado | — | `200 { usuario }` |
| `GET /sectores` | Autenticado | — | `200 { sectores: Sector[] }` |
| `POST /sectores` | Admin | `{ nombre, distrito, cota, provincia?, rio?, latitud?, longitud? }` | `201 { sector }` |
| `PATCH /sectores/:id`, `PUT /sectores/:id` | Admin | Cambios parciales de los campos de creación o `activo`; al menos uno | `200 { sector }` |
| `DELETE /sectores/:id` | Admin | ID de sector | `204` sin cuerpo; baja lógica |
| `POST /lecturas` | Admin, brigadista | `{ rio, nivel, medidoEn, sectorId?, fuente? }`. Envía `medidoEn` en ISO-8601 con zona | `201 { resultado: { lecturaId, rio, nivel, alertas } }` |
| `GET /lecturas` | Autenticado | Query `rio?`, `sectorId?`, `desde?`, `hasta?`; fechas en formato SQL UTC | `200 { lecturas: Lectura[] }` |
| `GET /alertas` | Autenticado | Query `activa?`. `false` lista inactivas; por defecto lista activas | `200 { alertas: Alerta[] }` |
| `POST /reportes` | Vecino | `{ sectorId, tipo, descripcion }` | `201 { reporte }` |
| `GET /reportes` | Admin, brigadista, vecino | Query `estado?`, `tipo?`, `sector?`, `page?` (1), `limit?` (20, máximo 100) | `200 { reportes, paginacion: { page, limit, total } }` |
| `GET /reportes/:id` | Admin, brigadista, vecino | ID de reporte | `200 { reporte }` |
| `GET /reportes/:id/atenciones` | Admin, brigadista, vecino | ID de reporte | `200 { atenciones: Atencion[] }` |
| `PATCH /reportes/:id/estado` | Brigadista | `{ estado, comentario? }`. Avanza de `pendiente` a `en_atencion` y de ahí a `atendido` | `200 { reporte }` |
| `GET /estadisticas` | Admin | Query `rio?`, `sectorId?` | `200 { estadisticas }` |
| `GET /usuarios` | Admin | Query `rol?`, `activo?` (`true` o `false`) | `200 { usuarios: Usuario[] }` |
| `PATCH /usuarios/:id` | Admin | `{ rol?, activo? }`; al menos un campo | `200 { usuario }` |

### Campos de respuesta

- **Usuario**: `id`, `nombre`, `email`, `rol`, `activo`, `creado_en`, `actualizado_en`. Roles `admin`, `brigadista`, `vecino` y `pm_qa`.
- **Sector**: `id`, `nombre`, `distrito`, `provincia`, `rio`, `cota`, `latitud`, `longitud`, `activo`. Las mutaciones de sector también devuelven las marcas de tiempo.
- **Lectura**: `id`, `sector_id`, `sector`, `rio`, `nivel`, `medido_en`, `fuente`. Las alertas generadas en el POST contienen `sectorId`, `color` y `diferenciaCota`.
- **Alerta autenticada**: `id`, `sector_id`, `sector`, `rio`, `lectura_id`, `color`, `nivel`, `diferencia_cota`, `activa`, `creada_en`.
- **Reporte**: `id`, `usuario_id`, `sector_id`, `sector`, `rio`, `tipo`, `descripcion`, `estado`, `creado_en`, `actualizado_en`. Tipos `inundacion`, `desborde`, `residuos` y `otro`. El vecino solo accede a reportes propios y a sus atenciones.
- **Atencion**: `id`, `reporte_id`, `atendido_por`, `atendido_por_nombre`, `estado_anterior`, `estado_nuevo`, `comentario`, `atendido_en`.
- **Estadísticas**: `resumen`, `alertasPorColor`, `reportesPendientes`, `atendidosHoy`, `niveles`, `lecturasRecientes`, `reportesPorTipo`, `reportesPorEstado`, `reportesPorTipoEstado`, `promedioAtencionPorTipo`, `promedioAtencionMinutos`. Los dos contadores son números, el promedio global admite `null` y las demás propiedades son listas.

### Errores

Formato común `{ "error": true, "codigo": "NO_AUTORIZADO", "mensaje": "Se requiere un Bearer token", "detalles": [] }`. La validación incluye los problemas de cada campo en `detalles`.

| HTTP | Uso |
| --- | --- |
| `400`, `413` | JSON mal formado o cuerpo mayor a 1 MB |
| `401` | Credenciales inválidas, token ausente, inválido o vencido, o usuario desactivado |
| `403` | El rol carece del permiso o el vecino no es dueño del reporte |
| `404` | Ruta o recurso inexistente |
| `409` | Correo ya registrado |
| `422` | Validación, transición de estado inválida o autodesactivación del administrador |
| `500` | Error interno con mensaje genérico |
