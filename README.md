<p align="center">
  <img src="docs/media/vigiario.svg" width="176" alt="Identidad visual de VigíaRío, un río entre montañas">
</p>

<h1 align="center">VigíaRío Iquitos</h1>

<p align="center"><strong>Ríos que nos unen</strong></p>
<p align="center">Monitoreo de niveles de río, alertas por sector y atención de reportes ciudadanos en Iquitos.</p>

<p align="center">
  <a href="https://github.com/javapgr/VigaRioIquitos/releases/tag/v1.0.0"><img src="https://img.shields.io/badge/release-v1.0.0-3d496a?style=flat-square&amp;logo=github&amp;logoColor=white" alt="Release oficial v1.0.0"></a>
  <a href="#instalación"><img src="https://img.shields.io/badge/arranque-Docker_Compose-2496ED?style=flat-square&amp;logo=docker&amp;logoColor=white" alt="Instalación con Docker Compose"></a>
</p>

<p align="center">
  <a href="#interfaces">Interfaces</a> ·
  <a href="#instalación">Instalación</a> ·
  <a href="#api-rest-y-modelo-de-datos">API</a> ·
  <a href="#testing-y-qa">QA</a> ·
  <a href="#documentación-y-versiones">Documentación</a>
</p>

## Problema y solución

La variación del nivel de los ríos puede generar condiciones de riesgo distintas en cada sector de Iquitos. Para consultar ese riesgo y dar seguimiento a una incidencia hacen falta lecturas vinculadas al territorio y un historial de atención.

VigíaRío centraliza las lecturas, las compara con la cota de cada sector y publica las alertas activas. En el mismo sistema, los vecinos registran incidencias y consultan su avance, mientras que los brigadistas documentan las atenciones y la administración supervisa la operación. Los datos semilla incluyen sectores asociados a los ríos Amazonas, Itaya y Nanay.

## Funcionalidades

- **Alertas públicas.** Consulta anónima de hasta 100 alertas activas almacenadas en MySQL, de la más reciente a la más antigua. Cada alerta muestra sector, río, color, nivel medido y fecha de emisión.
- **Reportes ciudadanos.** Registro de incidencias, consulta de reportes propios, filtros, detalle e historial.
- **Atención en brigada.** Bandeja de reportes y transición de `pendiente` a `en_atencion` y luego a `atendido`, con registro de cada cambio.
- **Lecturas y alertas.** Registro de niveles por río o sector. La API guarda la lectura, actualiza las alertas anteriores y genera las nuevas en una transacción.
- **Administración.** Gestión de usuarios y sectores, consulta de reportes e historial de lecturas, y estadísticas con tablas y gráficos.

## Interfaces

Capturas de la aplicación v1.0.0 ejecutada localmente con los datos semilla de MySQL.

<p align="center">
  <a href="docs/media/alertas-publicas.png"><img src="docs/media/alertas-publicas.png" width="920" alt="Alertas públicas, con resumen por color y listado por sector"></a>
  <br><strong>Alertas públicas por sector</strong>
</p>

<table>
  <tr>
    <td align="center"><a href="docs/media/ingreso.png"><img src="docs/media/ingreso.png" width="450" alt="Pantalla de inicio de sesión"></a><br><strong>Ingreso</strong></td>
    <td align="center"><a href="docs/media/panel-administrativo.png"><img src="docs/media/panel-administrativo.png" width="450" alt="Panel administrativo con últimas lecturas y estadísticas"></a><br><strong>Panel administrativo</strong></td>
  </tr>
</table>

## Stack tecnológico

| Capa | Tecnologías | Iconos |
| --- | --- | --- |
| **Frontend** | React 19, Vite, Tailwind CSS, React Router, Axios y Recharts | <img src="https://skillicons.dev/icons?i=react,vite,tailwind&amp;theme=dark" height="32" alt="React, Vite y Tailwind CSS"> |
| **Backend** | Node.js 20, Express 5, JWT, bcrypt y Zod | <img src="https://skillicons.dev/icons?i=nodejs,express&amp;theme=dark" height="32" alt="Node.js y Express"> |
| **Base de datos** | MySQL 8.0 y mysql2 | <img src="https://skillicons.dev/icons?i=mysql&amp;theme=dark" height="32" alt="MySQL"> |
| **DevOps** | Docker Compose, Nginx y GitHub Projects | <img src="https://skillicons.dev/icons?i=docker,nginx,github&amp;theme=dark" height="32" alt="Docker, Nginx y GitHub"> |
| **Testing** | Vitest, Supertest y Playwright | <img src="https://cdn.simpleicons.org/vitest/6E9F18" width="28" height="28" alt="Vitest"> <img src="https://skillicons.dev/icons?i=playwright&amp;theme=dark" height="32" alt="Playwright"> |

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

Con Git, Docker Engine o Docker Desktop y Compose v2:

```bash
git clone --branch v1.0.0 https://github.com/javapgr/VigaRioIquitos.git
cd VigiaRioIquitos
cp .env.example .env
```

En PowerShell, sustituye el último comando por `Copy-Item .env.example .env`. Completa el archivo antes de arrancar.

| Variable | Uso |
| --- | --- |
| `DB_ROOT_PASSWORD` | Contraseña local del usuario raíz de MySQL. |
| `DB_PASSWORD` | Contraseña local de la cuenta MySQL `vigia` que usa la API. |
| `JWT_SECRET` | Secreto local de firma de tokens, de al menos 16 caracteres. |

```bash
docker compose up --build -d --wait
```

Abre [localhost:8080](http://localhost:8080). La [guía de instalación](docs/INSTALACION.md) explica cómo comprobar los servicios, usar los datos semilla y detener el entorno.

## Roles y permisos

| Acceso | Permisos principales |
| --- | --- |
| Público | Consultar alertas activas, registrarse como vecino e iniciar sesión. |
| Vecino | Crear reportes y consultar sus propios reportes, detalles y atenciones. |
| Brigadista | Consultar la bandeja de reportes, registrar atenciones y cargar lecturas. |
| Administrador | Consultar reportes y estadísticas, gestionar sectores y usuarios, y consultar o registrar lecturas según los permisos de la API. |
| `pm_qa` | Consultar sectores, lecturas y alertas autenticadas. Los permisos operativos se aplican en la API. |

## API REST y modelo de datos

Base `/api`, respuestas JSON y encabezado `Authorization: Bearer <token>` para rutas protegidas. El [contrato API](docs/API_CONTRACT.md) detalla métodos, filtros, estructuras, códigos de respuesta y permisos.

| Ruta | Uso |
| --- | --- |
| `GET /api/alertas/publicas` | Consulta anónima de alertas activas. |
| `POST /api/auth/login` | Inicio de sesión. |
| `POST /api/reportes` | Creación de un reporte por un vecino. |
| `PATCH /api/reportes/:id/estado` | Cambio de estado por un brigadista. |
| `POST /api/lecturas` | Registro de una lectura por brigadista o administrador. |
| `GET /api/estadisticas` | Estadísticas para administración. |

<details>
<summary>Diagrama entidad-relación</summary>

```mermaid
erDiagram
    USUARIOS ||--o{ LECTURAS_NIVEL : registra
    USUARIOS ||--o{ REPORTES : crea
    USUARIOS ||--o{ ATENCIONES : realiza
    SECTORES ||--o{ LECTURAS_NIVEL : contiene
    SECTORES ||--o{ ALERTAS : genera
    SECTORES ||--o{ REPORTES : recibe
    LECTURAS_NIVEL ||--o{ ALERTAS : origina
    REPORTES ||--o{ ATENCIONES : tiene
```

Consulta el [diagrama y las reglas de integridad](db/ER_DIAGRAM.md) junto al esquema de MySQL.

</details>

## Testing y QA

| Verificación | Resultado registrado |
| --- | --- |
| Regresión de API con MySQL 8.0.46 | **28/28** en el [PR #18](https://github.com/javapgr/VigaRioIquitos/pull/18#issuecomment-7386706438). |
| Alertas públicas | **2/2** pruebas de API y **1/1** en Chrome en el [PR #21](https://github.com/javapgr/VigaRioIquitos/pull/21). |
| Candidato v1.0.0 | Arranque con volumen limpio en Compose y **5/5** en una ejecución de Chrome. Incluyó alertas anónimas, reportes, atenciones, lecturas y estadísticas. [Evidencia del PR #24](https://github.com/javapgr/VigaRioIquitos/pull/24) |

La [guía de pruebas](tests/README.md) explica cómo ejecutar Vitest, Supertest y Playwright. La [publicación v1.0.0](https://github.com/javapgr/VigaRioIquitos/releases/tag/v1.0.0) registra el commit de entrega.

## Metodología

El [tablero Kanban](https://github.com/users/javapgr/projects/13) organiza el ciclo de trabajo en GitHub Projects.

```text
Backlog → Todo → In Progress → Code Review → QA Testing → Done
```

Cada cambio parte de un issue, usa una rama desde `develop` y se entrega por Pull Request con revisión de código y evidencia de QA. Las entregas se promueven a `main` mediante un PR de release.

## Equipo

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/javapgr"><img src="https://avatars.githubusercontent.com/u/219924797?v=4&amp;s=144" alt="Avatar de javapgr" width="72" height="72"><br><strong>javapgr</strong></a><br>	Project Manager · QA Engineer · DevOps
    </td>
    <td align="center">
      <a href="https://github.com/eduardosalinasurquia-sketch"><img src="https://avatars.githubusercontent.com/u/222551093?v=4&amp;s=144" alt="Avatar de eduardosalinasurquia-sketch" width="72" height="72"><br><strong>eduardosalinasurquia-sketch</strong></a><br>Backend Developer · Database
    </td>
    <td align="center">
      <a href="https://github.com/Maycol-Lozano"><img src="https://avatars.githubusercontent.com/u/325080603?v=4&amp;s=144" alt="Avatar de Maycol-Lozano" width="72" height="72"><br><strong>Maycol-Lozano</strong></a><br>Frontend Developer · API Integration
    </td>
  </tr>
</table>

## Documentación y versiones

| Referencia | Contenido |
| --- | --- |
| [Instalación local](docs/INSTALACION.md) | Variables, servicios y datos semilla. |
| [Arquitectura](docs/ARCHITECTURE.md) · [Contrato API](docs/API_CONTRACT.md) | Límites del monorepo e interfaces HTTP. |
| [Flujo del Backend](docs/BACKEND_WORKFLOW.md) · [Estándares](docs/CODING_STANDARDS.md) | Trabajo por issue, revisión y criterios de verificación. |
| [Guía de pruebas](tests/README.md) · [Evidencia del smoke final](https://github.com/javapgr/VigaRioIquitos/pull/24) | Ejecución y resultado del candidato integrado. |
| [v1.0.0](https://github.com/javapgr/VigaRioIquitos/releases/tag/v1.0.0) · [Historial de releases](https://github.com/javapgr/VigaRioIquitos/releases) | Notas y commits de entrega. |

Iconos del stack de [Skill Icons](https://github.com/tandpfun/skill-icons) y [Simple Icons](https://simpleicons.org/). Badges de [Shields.io](https://shields.io/).
