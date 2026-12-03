# Arquitectura del monorepo

| Directorio | Responsabilidad |
| --- | --- |
| `api/` | API Express, autenticación, autorización y acceso a MySQL. |
| `web/` | SPA de React y Vite, navegación por rol y consumo de la API. |
| `db/` | Esquema, datos semilla, vistas, migración y diagrama ER. |
| `docs/` | Contrato API, decisiones técnicas y evidencia de QA. |
| `tests/` | Guía de ejecución de las suites de cada componente. |

El navegador carga la SPA desde Nginx. Nginx entrega `/api/` a Express bajo el mismo origen. Compose conecta `web`, `api` y `db` en una red interna, publica HTTP en el puerto 8080 y guarda MySQL en un volumen nombrado.

La API encadena rutas, middleware, controladores y servicios o repositorios. Valida permisos en el servidor y usa consultas parametrizadas. Las operaciones que escriben varias filas relacionadas se ejecutan dentro de una transacción en una sola conexión.

El frontend organiza la navegación en rutas y layouts por rol. Las páginas usan componentes compartidos y funciones cliente en `web/src/services/`. Backend y Frontend pueden trabajar en paralelo usando el [contrato API](API_CONTRACT.md) para coordinar cambios.
