# Pruebas

- Las suites de Vitest están en `api/tests/`. Desde `api/`, instala dependencias y ejecuta `npm test`. Las pruebas que requieren MySQL se habilitan con `RUN_DB_TESTS=true` y una base de prueba inicializada con los scripts de `db/`.
- Las pruebas de navegador están en `web/e2e/`. Desde `web/`, instala dependencias con `npm ci` y ejecuta `npm run test:e2e` con la API de prueba en ejecución. Vite usa `VIGIA_API_TARGET` para dirigir el proxy a la API, con `http://localhost:3000` por defecto.
