# Diagrama ER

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

Lecturas, alertas y reportes usan ON DELETE RESTRICT para proteger trazabilidad.
Las atenciones dependen de su reporte y usan ON DELETE CASCADE.
