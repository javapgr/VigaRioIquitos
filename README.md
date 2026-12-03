# Backend Workflow

## Propósito

Este archivo conserva el flujo inicial de implementación del backend de VigíaRío Iquitos. Las reglas vigentes por tarea, rama y revisión están centralizadas en [BACKEND_WORKFLOW.md](BACKEND_WORKFLOW.md).

## Reglas

1. Trabajar sobre la rama específica de la tarea y actualizarla antes de iniciar el trabajo.
2. Implementar una sola tarea del backlog a la vez, en orden BE-01 → BE-05 salvo acuerdo del equipo.
3. No subir `.env`, secretos, `node_modules`, builds ni credenciales.
4. Cada tarea debe incluir pruebas, documentación y verificación de sus criterios de aceptación.
5. Una tarea solo está terminada después de la revisión de código y la corrección de observaciones.
6. Crear un commit convencional por tarea revisada; no mezclar tareas en un mismo commit.
7. Subir cada commit a la rama de la tarea y abrir el Pull Request correspondiente hacia `develop`.
8. Registrar decisiones pendientes con PM/QA antes de implementar dependencias ambiguas.

## Flujo obligatorio

```text
Seleccionar tarea → implementar → probar → revisar criterios → revisión de código
→ corregir observaciones → commit convencional → push a la rama de tarea → Pull Request a develop
```

Comandos de entrega:

```powershell
git status
git pull --ff-only origin feature/<tarea>
# implementar y probar
git diff --check
git add <archivos-de-la-tarea>
git commit -m "<tipo>(<ámbito>): <descripción>"
git push origin feature/<tarea>
```

Si aparecen cambios ajenos, detenerse y revisarlos antes de hacer `add` o `commit`.

## Backlog

### BE-01 — Base de datos

- Crear `usuarios`, `sectores`, `lecturas_nivel`, `alertas`, `reportes` y `atenciones`.
- Entregar `db/01_schema.sql`, `db/02_seed.sql`, `db/03_views.sql` y diagrama ER.
- Justificar FK con `ON DELETE` y agregar índices para estado/sector de reportes y fecha de lecturas.
- Sembrar 3 usuarios por rol, 10 sectores de al menos 4 distritos, 15 lecturas y 30 reportes.
- Crear `v_resumen_sector`, incluyendo el promedio hasta la primera atención.
- Verificar todo en MySQL 8.

### BE-02 — API y autenticación

- Usar las capas `routes → controllers → services → repositories`.
- Configurar pool SQL parametrizado y middlewares de auth, roles, validación, errores y logger.
- Implementar `POST /api/auth/registro`, `POST /api/auth/login` y `GET /api/auth/perfil`.
- Permitir registro público solo para vecino; usar bcrypt y JWT de 2 horas con Bearer.
- No devolver `password_hash`; usar errores con `error`, `mensaje`, `detalles`.
- Publicar el contrato de API para frontend.

### BE-03 — Sectores y alertas

- Implementar CRUD de `/api/sectores`; los cambios requieren administrador.
- Implementar `POST /api/lecturas`, historial con `rio`, `desde`, `hasta` y `GET /api/alertas?activa=true`.
- En una transacción, guardar lectura, desactivar alertas anteriores y crear nuevas por sector del río.
- Usar la misma conexión para begin/commit/rollback y liberarla en `finally`.
- Probar rollback y límites: roja si `nivel - cota >= 0`; naranja desde `-0,50` hasta menor que `0`; amarilla desde `-1` hasta menor que `-0,50`; sin alerta si es menor que `-1`.

### BE-04 — Reportes y atenciones

- Implementar creación, listado con filtros `estado`, `tipo`, `sector`, `page`, `limit`, cambio de estado y consulta de atenciones.
- Los vecinos solo consultan sus propios reportes; el cambio de estado requiere brigadista.
- Registrar cambio y atención en una transacción.
- Permitir solo `pendiente → en_atencion → atendido`; responder `422` ante salto inválido.
- Validar propiedad, permisos y acceso al historial.

### BE-05 — Administración y estadísticas

- Implementar `GET /api/estadisticas` con resumen por sector, alertas por color, pendientes, atendidos hoy, series de nivel, reportes por tipo/estado y promedio de atención.
- Implementar `GET/PATCH /api/usuarios` para listar, cambiar rol y desactivar usuarios.
- Rechazar autenticación y operaciones de usuarios desactivados.
- Validar agregaciones contra SQL y entregar datos para el dashboard.

## Aceptación general

- Validar permisos en servidor y verificar `401`, `403` y `422`.
- Probar transacciones y rollback de lecturas/alertas y de cambios de estado/atenciones.
- Validar índices y agregaciones.
- Entregar scripts SQL, diagrama ER, API funcional, contrato de endpoints y colección Postman en `api/docs/`.
- Coordinar `api/Dockerfile`: `node:20-alpine`, dependencias de producción, usuario no root y `.dockerignore`.
- Mantener variables de entorno fuera del repositorio y sin secretos publicados.

## Stack y estructura

- Node.js 20, Express, MySQL 8, `mysql2/promise`, JWT, bcrypt, Zod y dotenv.
- En `api/src/`: `config`, `routes`, `controllers`, `services`, `repositories`, `middlewares`, `app.js` y `server.js`.
- Mantener `api/tests/`, `api/docs/`, `api/Dockerfile` y los SQL dentro de `db/`.
- Flujo de petición: `route → middleware → controller → service → repository → MySQL`.

## Pruebas antes de cada commit

Desde `api/`, con MySQL y el entorno local configurados:

```powershell
npm run dev
npm test
```

Para ejecutar las pruebas críticas de integración con MySQL 8 en una base
temporal inicializada con `db/01_schema.sql`, `db/02_seed.sql` y
`db/03_views.sql`, configurar las variables `DB_*` y ejecutar:

```powershell
$env:RUN_DB_TESTS = 'true'
npm test
```

Estas pruebas cubren persistencia de registro/login/perfil, permisos de
administración, listado de usuarios con y sin filtros, y PATCH parcial de
sectores. Si `RUN_DB_TESTS` no está activo, la suite unitaria no requiere MySQL.

Probar también en Postman con Bearer token los permisos, errores, validaciones, transacciones y rollback de la tarea.

## Convención de commits

Usar Conventional Commits, por ejemplo:

```text
feat(db): create initial backend schema
feat(auth): add registration login and profile
feat(alerts): process river readings atomically
feat(reports): add report status transitions
feat(admin): add statistics and user management
```

Antes del push, confirmar que `git status` esté limpio y que el commit contenga únicamente la tarea revisada.

## Decisiones pendientes

- Acordar con PM si `GET /api/alertas` tendrá acceso público limitado, sin datos personales, pues la guía menciona frontend público y autenticación.
- Confirmar límites de alertas, formatos JSON, permisos y acceso al historial de atenciones.
- API key IoT y Socket.IO quedan fuera del alcance obligatorio.

## Estado

| Tarea | Estado | Commit / revisión |
|---|---|---|
| BE-01 Base de datos | Pendiente | — |
| BE-02 API y autenticación | Pendiente | — |
| BE-03 Sectores y alertas | Pendiente | — |
| BE-04 Reportes y atenciones | Pendiente | — |
| BE-05 Administración y estadísticas | Pendiente | — |

## Flujo vigente de revisión

El flujo vigente está en [BACKEND_WORKFLOW.md](BACKEND_WORKFLOW.md). Cada tarea
se publica en su rama específica, se prueba, se envía mediante Pull Request a
`develop`, se vincula con su Issue y queda pendiente de revisión de código y QA
antes de integrarse. La tabla anterior es histórica y no representa por sí sola
el estado de aprobación.

# Vigiario Iquitos
# VigíaRío Iquitos

Plataforma web full stack para monitorear el nivel de los ríos Amazonas, Itaya y Nanay y gestionar reportes de inundación en Belén, Punchana, San Juan e Iquitos.

Entre diciembre y mayo los ríos crecen y afectan a miles de familias. Hoy los reportes llegan dispersos por WhatsApp, Facebook y llamadas, y las brigadas no tienen una vista única de los sectores en riesgo. VigíaRío resuelve esto:

- Registra lecturas del nivel del río y genera alertas automáticas por sector.
- Permite a los vecinos reportar incidencias (inundación, vivienda afectada, agua, víveres, evacuación).
- Permite a los brigadistas atender reportes y dejar registro de cada acción.
- Da a la coordinación un panel con estadísticas por sector, tipo y estado.

## Integrantes y roles

| Integrante | Rol | Responsabilidad |
|---|---|---|
| Maycol <APELLIDO> | Frontend | `web/` (React + Vite) |
| <NOMBRE> | Backend | `api/` y `db/` (Node.js, Express, MySQL) |
| <NOMBRE> | PM / QA | Integración, Docker Compose, pruebas y release v1.0.0 |

> Completar nombres y apellidos reales.

## Estructura del monorepo

```
api/                 API REST (Node.js 20, Express, MySQL 8)
web/                 Frontend (React + Vite)
db/                  Scripts SQL: 01_schema.sql, 02_seed.sql, 03_views.sql
docker-compose.yml   Servicios db, api y web
.env.example         Variables de entorno
```

## Stack

- **Frontend:** React, Vite, react-router-dom, Axios, Recharts, Tailwind CSS
- **Backend:** Node.js 20, Express, mysql2/promise, JWT, bcrypt, Zod
- **Base de datos:** MySQL 8
- **Infraestructura:** Docker y Docker Compose, Nginx

## Frontend (`web/`)

### Pantallas por rol

| Rol | Pantallas |
|---|---|
| Público | Login, Registro, Lista de alertas activas (sin datos personales) |
| Vecino | Nuevo reporte, Mis reportes con estado e historial |
| Brigadista | Bandeja de reportes con filtros y paginación, Detalle con cambio de estado y registro de acción, Registro de lectura de nivel |
| Admin | Panel con gráficos, CRUD de sectores, Gestión de usuarios y roles, Historial de lecturas |

### Rutas

```
/login   /registro   /alertas
/vecino/reportes/nuevo   /vecino/reportes
/brigadista/reportes   /brigadista/reportes/:id   /brigadista/lecturas/nueva
/admin   /admin/sectores   /admin/usuarios   /admin/lecturas
```

### Ejecutar en desarrollo

Requiere Node 20.19 o superior.

```bash
cd web
npm install
npm run dev
```

Abre http://localhost:5173. El proxy de Vite envía `/api` a http://localhost:3000.

### Pruebas funcionales del Frontend

Con las rutas de reportes, atenciones y estadísticas disponibles en la API y
una base MySQL de pruebas inicializada y la API escuchando en el puerto 3000, instala Chromium con
`npx playwright install chromium` y ejecuta desde `web/`:

```bash
npm run test:e2e
```

Las pruebas usan cuentas semilla de admin y brigadista, y crean usuarios y
reportes de prueba. Ejecútalas únicamente contra una base descartable.
Si la API escucha en otro puerto, define `VIGIA_API_TARGET`. Puedes ejecutar la
suite a 390 × 844 con `E2E_MOBILE=true`.

### Estructura de `web/src`

```
components/   Tabla, Modal, StatusBadge, Paginador
pages/        public, vecino, brigadista, admin
layouts/      Layouts por rol
context/      AuthContext
hooks/        useReportes
services/     api, auth, reportes
routes/       RutaProtegida, AppRoutes
```

## Cómo levantar con Docker

Instala Git, Docker Engine o Docker Desktop y Docker Compose v2. Antes de arrancar, edita el `.env` de la raíz con valores locales para `DB_ROOT_PASSWORD`, `DB_PASSWORD` y `JWT_SECRET`. Usa contraseñas distintas y un secreto JWT de al menos 16 caracteres.

Consulta la [arquitectura del monorepo](docs/ARCHITECTURE.md), los [estándares de desarrollo](docs/CODING_STANDARDS.md) y la [guía de pruebas](tests/README.md).

```bash
git clone https://github.com/javapgr/VigaRioIquitos.git
cd VigaRioIquitos
cp .env.example .env
# Completa DB_ROOT_PASSWORD, DB_PASSWORD y JWT_SECRET en .env.
# Usa contraseñas distintas y un JWT_SECRET de al menos 16 caracteres.
docker compose up --build
```

La aplicación queda disponible en http://localhost:8080 con los datos semilla.
Comprueba el proxy hacia la API en http://localhost:8080/api/health.
MySQL ejecuta los SQL de `db/` al inicializar el volumen por primera vez.
`docker compose down` detiene los servicios y conserva los datos.

## Usuarios de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Admin | <completar> | <completar> |
| Brigadista | <completar> | <completar> |
| Vecino | <completar> | <completar> |

## Diagrama entidad-relación

<!-- Agregar imagen o diagrama Mermaid (responsable: Backend) -->

## Endpoints

<!-- Lista de endpoints (responsable: Backend) -->

## Flujo de trabajo con Git

- Ramas: `main` (estable), `develop` (integración) y `feature/<nombre>` por funcionalidad.
- Commits convencionales: `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`.
- Pull Requests de `feature/*` hacia `develop`, revisados por otro integrante.
- Versión final: tag `v1.0.0` sobre `main`.
