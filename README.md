# Backend Workflow

## Propósito

Este archivo define el flujo obligatorio para implementar y entregar el backend de VigíaRío Iquitos, tarea por tarea, sobre la rama `Backend-Developer`.

## Reglas

1. Trabajar sobre `Backend-Developer` y actualizarla antes de iniciar cada tarea.
2. Implementar una sola tarea del backlog a la vez, en orden BE-01 → BE-05 salvo acuerdo del equipo.
3. No subir `.env`, secretos, `node_modules`, builds ni credenciales.
4. Cada tarea debe incluir pruebas, documentación y verificación de sus criterios de aceptación.
5. Una tarea solo está terminada después de la revisión de código y la corrección de observaciones.
6. Crear un commit convencional por tarea revisada; no mezclar tareas en un mismo commit.
7. Subir cada commit a `Backend-Developer`.
8. Registrar decisiones pendientes con PM/QA antes de implementar dependencias ambiguas.

## Flujo obligatorio

```text
Seleccionar tarea → implementar → probar → revisar criterios → revisión de código
→ corregir observaciones → commit convencional → push a Backend-Developer
```

Comandos de entrega:

```powershell
git status
git pull --ff-only origin Backend-Developer
# implementar y probar
git diff --check
git add <archivos-de-la-tarea>
git commit -m "<tipo>(<ámbito>): <descripción>"
git push origin Backend-Developer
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
+
## Ramas por tarea

Cada tarea debe trabajarse y publicarse únicamente en la rama que le corresponde.

| Rama | Tarea |
|---|---|
| `feature/backend-setup` | BE-01 · Node.js y Express |
| `feature/database-schema` | Base de datos MySQL |
| `feature/auth-api` | Autenticación JWT |
| `feature/users-api` | Gestión de usuarios |
| `feature/reports-api` | Gestión de reportes |
| `feature/alert-engine` | Motor de alertas |
| `feature/attention-api` | Gestión de atenciones |
| `feature/statistics-api` | Estadísticas |

## Entrega por rama

Para cada tarea:

1. Cambiar a la rama específica.
2. Actualizarla desde el remoto.
3. Implementar únicamente esa tarea.
4. Ejecutar pruebas y revisar criterios de aceptación.
5. Crear un commit en español con Conventional Commits.
6. Subir el commit a la misma rama específica.
7. Abrir un Pull Request hacia `feature/backend` o la rama de integración acordada.

Ejemplo:

```powershell
git switch feature/database-schema
git pull --ff-only origin feature/database-schema
# implementar, probar y revisar
git add db/
git commit -m "feat(db): implementar esquema de base de datos"
git push origin feature/database-schema
```

Cada tarea terminada debe tener su propio commit y revisión en la rama indicada.
No subir directamente una tarea a `feature/backend`, salvo cambios de integración
o coordinación del equipo.


