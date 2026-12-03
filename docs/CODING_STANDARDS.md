# Estándares de desarrollo

- Trabaja por issue en una rama desde `develop`. Usa Conventional Commits y abre un PR hacia `develop` con la evidencia de las pruebas aplicables.
- Valida las entradas y los permisos en la API. Usa parámetros para los valores SQL y transacciones para escrituras relacionadas.
- Usa módulos ES, `camelCase` para variables y funciones, `PascalCase` para componentes React y `snake_case` para columnas SQL.
- Mantén los estados de carga, error y vacío en las pantallas que consumen la API.
- Coordina los cambios de interfaces mediante el contrato API. Versiona ejemplos de entorno sin secretos.
