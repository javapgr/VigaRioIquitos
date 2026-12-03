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

```bash
git clone https://github.com/javapgr/VigaRioIquitos.git
cd VigaRioIquitos
cp .env.example .env
docker compose up --build
```

La aplicación queda disponible en http://localhost:8080 con los datos semilla.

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
