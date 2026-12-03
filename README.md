# VigíaRío Iquitos

**Monitoreo de niveles de río, alertas por sector y atención de reportes ciudadanos en Iquitos.**

[![Versión v1.0.0](https://img.shields.io/badge/versi%C3%B3n-v1.0.0-20674f)](https://github.com/javapgr/VigaRioIquitos/releases/tag/v1.0.0)
![React 19](https://img.shields.io/badge/React-19-087ea4?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0891b2?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-404040?logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479a1?logo=mysql&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker-Compose-2496ed?logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-web-009639?logo=nginx&logoColor=white)

[Instalación](#instalación) · [Roles](#roles-y-permisos) · [API](#api) · [Pruebas](#pruebas-y-qa) · [Entrega v1.0.0](https://github.com/javapgr/VigaRioIquitos/releases/tag/v1.0.0)

## Problema y solución

La variación del nivel de los ríos puede generar condiciones de riesgo distintas en cada sector de Iquitos. Para consultar ese riesgo y dar seguimiento a una incidencia hacen falta lecturas vinculadas al territorio y un historial de atención.

VigíaRío centraliza las lecturas, las compara con la cota de cada sector y publica las alertas activas. En el mismo sistema, los vecinos registran incidencias y consultan su avance, mientras que los brigadistas documentan las atenciones y la administración supervisa la operación. Los datos semilla incluyen sectores asociados a los ríos Amazonas, Itaya y Nanay.

## Funcionalidades

- **Alertas públicas.** Consulta anónima de hasta 100 alertas activas almacenadas en MySQL, de la más reciente a la más antigua. Cada alerta muestra sector, río, color, nivel medido y fecha de emisión.
- **Reportes ciudadanos.** Registro de incidencias, consulta de reportes propios, filtros, detalle e historial.
- **Atención en brigada.** Bandeja de reportes y transición de `pendiente` a `en_atencion` y luego a `atendido`, con registro de cada cambio.
- **Lecturas y alertas.** Registro de niveles por río o sector. La API guarda la lectura, actualiza las alertas anteriores y genera las nuevas en una transacción.
- **Administración.** Gestión de usuarios y sectores, consulta de reportes e historial de lecturas, y estadísticas con tablas y gráficos.

## Arquitectura Fullstack

React y Vite construyen la SPA. React Router organiza la navegación por rol, Axios se usa en el cliente autenticado y Recharts muestra las series y agregados del panel. Nginx sirve la SPA y envía las solicitudes de `/api/` a Express en el mismo origen. La API valida entradas y permisos, usa JWT para la sesión y bcrypt para el hash de contraseñas. MySQL almacena los datos y las vistas de resumen.

```mermaid
flowchart LR
    Browser["Navegador"]
    subgraph Compose["Red de Docker Compose"]
        Web["web · Nginx y SPA React"]
        API["api · Node.js y Express"]
        DB[("db · MySQL 8.0")]
        Volume[("Volumen db-data")]
        Web -->|"/api/ · HTTP/JSON"| API
        API -->|"Consultas y transacciones"| DB
        DB --- Volume
    end
    Browser -->|"HTTP · puerto 8080"| Web
```

### Monorepo

| Ruta | Contenido |
| --- | --- |
| [`api/`](api/) | API Express, rutas, middleware, servicios, repositorios y pruebas Vitest. |
| [`web/`](web/) | SPA React, páginas por rol y pruebas end-to-end con Playwright. |
| [`db/`](db/) | Esquema, datos semilla, vistas, migración y [diagrama entidad-relación](db/ER_DIAGRAM.md). |
| [`docs/`](docs/) | Contrato, [arquitectura](docs/ARCHITECTURE.md), estándares y evidencia de QA. |
| [`tests/`](tests/) | Guía para ejecutar las suites de API y navegador. |
| [`docker-compose.yml`](docker-compose.yml) | Servicios, red, comprobaciones de salud y volumen de MySQL. |

## Instalación

Necesitas Git, Docker Engine o Docker Desktop y Docker Compose v2. Clona la versión oficial y copia el archivo de ejemplo.

```bash
git clone --branch v1.0.0 https://github.com/javapgr/VigaRioIquitos.git
cd VigiaRioIquitos
cp .env.example .env
```

En PowerShell, usa `Copy-Item .env.example .env`. Completa las tres variables del `.env` de la raíz antes de arrancar.

| Variable | Valor que debes configurar |
| --- | --- |
| `DB_ROOT_PASSWORD` | Contraseña local del usuario raíz de MySQL. |
| `DB_PASSWORD` | Contraseña local de la cuenta de servicio `vigia` que usa la API. Usa un valor distinto al de root. |
| `JWT_SECRET` | Secreto local de firma de tokens, de al menos 16 caracteres. |

```bash
docker compose up --build -d --wait
docker compose ps
```

- **Aplicación:** [http://localhost:8080](http://localhost:8080)
- **Alertas públicas:** [http://localhost:8080/alertas](http://localhost:8080/alertas)
- **Estado de la API:** [http://localhost:8080/api/health](http://localhost:8080/api/health)

MySQL carga el esquema, los datos semilla, las vistas y la migración la primera vez que se inicializa el volumen. Puedes registrar una cuenta de vecino desde `/registro`. Para detener los servicios y conservar los datos, ejecuta `docker compose down`. El archivo [`api/.env.example`](api/.env.example) describe la configuración para ejecutar la API por separado.

## Roles y permisos

| Acceso | Permisos principales |
| --- | --- |
| Público | Consultar alertas activas, registrarse como vecino e iniciar sesión. |
| Vecino | Crear reportes y consultar sus propios reportes, detalles y atenciones. |
| Brigadista | Consultar la bandeja de reportes, registrar atenciones y cargar lecturas. |
| Administrador | Consultar reportes y estadísticas, gestionar sectores y usuarios, y consultar o registrar lecturas según los permisos de la API. |
| `pm_qa` | Consultar sectores, lecturas y alertas autenticadas. Los permisos operativos se aplican en la API. |

## API

Base `/api`, respuestas JSON y encabezado `Authorization: Bearer <token>` para rutas protegidas. El [contrato API](docs/API_CONTRACT.md) detalla métodos, filtros, estructuras, códigos de respuesta y permisos.

| Ruta | Uso |
| --- | --- |
| `GET /api/alertas/publicas` | Consulta anónima de alertas activas. |
| `POST /api/auth/login` | Inicio de sesión. |
| `POST /api/reportes` | Creación de un reporte por un vecino. |
| `PATCH /api/reportes/:id/estado` | Cambio de estado por un brigadista. |
| `POST /api/lecturas` | Registro de una lectura por brigadista o administrador. |
| `GET /api/estadisticas` | Estadísticas para administración. |

## Pruebas y QA

| Verificación | Resultado registrado |
| --- | --- |
| Regresión de API con MySQL 8.0.46 | **28/28** en el [PR #18](https://github.com/javapgr/VigaRioIquitos/pull/18#issuecomment-7386706438). |
| Alertas públicas | **2/2** pruebas de API y **1/1** en Chrome en el [PR #21](https://github.com/javapgr/VigaRioIquitos/pull/21). |
| Candidato v1.0.0 | Arranque con volumen limpio en Compose y **5/5** en una ejecución de Chrome. Incluyó alertas anónimas, reportes, atenciones, lecturas y estadísticas. [Evidencia del PR #24](https://github.com/javapgr/VigaRioIquitos/pull/24) |

La [guía de pruebas](tests/README.md) explica cómo ejecutar Vitest, Supertest y Playwright. La [publicación v1.0.0](https://github.com/javapgr/VigaRioIquitos/releases/tag/v1.0.0) registra el commit de entrega.

## Metodología y equipo

El [tablero de GitHub Projects](https://github.com/users/javapgr/projects/13) organiza las tareas desde el backlog hasta `Done`. Cada cambio se vincula a un issue, usa una rama desde `develop` y se entrega con un Pull Request, revisión de código y evidencia de QA. Las publicaciones pasan de `develop` a `main` mediante un PR de release. Consulta los [estándares de desarrollo](docs/CODING_STANDARDS.md) y el [flujo de trabajo del Backend](docs/BACKEND_WORKFLOW.md).

| Cuenta de GitHub | Responsabilidad reflejada en el repositorio |
| --- | --- |
| [@javapgr](https://github.com/javapgr) | Coordinación de integración, documentación y entrega. |
| [@eduardosalinasurquia-sketch](https://github.com/eduardosalinasurquia-sketch) | Backend, API y base de datos. |
| [@Maycol-Lozano](https://github.com/Maycol-Lozano) | Frontend, flujos por rol e integración con la API. |
