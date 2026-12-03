# Instalación local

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

MySQL carga el esquema, los datos semilla, las vistas y la migración la primera vez que se inicializa el volumen. Puedes registrar una cuenta de vecino desde `/registro`. Para detener los servicios y conservar los datos, ejecuta `docker compose down`. El archivo [`api/.env.example`](../api/.env.example) describe la configuración para ejecutar la API por separado.
