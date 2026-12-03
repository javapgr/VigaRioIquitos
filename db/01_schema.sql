-- VigiaRio Iquitos - BE-01 database schema
CREATE DATABASE IF NOT EXISTS vigia_rio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vigia_rio;
SET FOREIGN_KEY_CHECKS = 0;
DROP VIEW IF EXISTS v_resumen_sector;
DROP TABLE IF EXISTS atenciones, reportes, alertas, lecturas_nivel, sectores, usuarios;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE usuarios (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, nombre VARCHAR(120) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL,
 rol ENUM('admin','brigadista','vecino','pm_qa') NOT NULL DEFAULT 'vecino',
 activo BOOLEAN NOT NULL DEFAULT TRUE, creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX idx_usuarios_rol_activo (rol,activo)
) ENGINE=InnoDB;

CREATE TABLE sectores (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, nombre VARCHAR(120) NOT NULL,
 distrito VARCHAR(100) NOT NULL, provincia VARCHAR(100) NOT NULL DEFAULT 'Maynas',
 rio VARCHAR(80) NOT NULL DEFAULT 'Amazonas', cota DECIMAL(6,2) NOT NULL,
 latitud DECIMAL(10,7), longitud DECIMAL(10,7), activo BOOLEAN DEFAULT TRUE,
 creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP, UNIQUE KEY uq_sector (nombre,distrito),
 INDEX idx_sectores_rio_activo (rio,activo)
) ENGINE=InnoDB;

CREATE TABLE lecturas_nivel (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, rio VARCHAR(80) NOT NULL,
 sector_id BIGINT UNSIGNED NULL,
 nivel DECIMAL(6,2) NOT NULL, medido_en DATETIME(3) NOT NULL,
 fuente VARCHAR(80) NOT NULL DEFAULT 'manual', registrado_por BIGINT UNSIGNED NOT NULL,
 creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (sector_id) REFERENCES sectores(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 FOREIGN KEY (registrado_por) REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 INDEX idx_lecturas_rio_fecha (rio,medido_en), INDEX idx_lecturas_sector_fecha (sector_id,medido_en), INDEX idx_lecturas_fecha (medido_en)
) ENGINE=InnoDB;

CREATE TABLE alertas (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, sector_id BIGINT UNSIGNED NOT NULL,
 lectura_id BIGINT UNSIGNED NOT NULL, color ENUM('roja','naranja','amarilla') NOT NULL,
 nivel DECIMAL(6,2) NOT NULL, diferencia_cota DECIMAL(6,2) NOT NULL,
 activa BOOLEAN DEFAULT TRUE, creada_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP, desactivada_en DATETIME,
 FOREIGN KEY (sector_id) REFERENCES sectores(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 FOREIGN KEY (lectura_id) REFERENCES lecturas_nivel(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 INDEX idx_alertas_activa_color (activa,color), INDEX idx_alertas_sector_activa (sector_id,activa)
) ENGINE=InnoDB;

CREATE TABLE reportes (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, usuario_id BIGINT UNSIGNED NOT NULL,
 sector_id BIGINT UNSIGNED NOT NULL, tipo ENUM('inundacion','desborde','residuos','otro') NOT NULL,
 descripcion TEXT NOT NULL, estado ENUM('pendiente','en_atencion','atendido') DEFAULT 'pendiente',
 creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP, actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 FOREIGN KEY (sector_id) REFERENCES sectores(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 INDEX idx_reportes_estado (estado), INDEX idx_reportes_sector_estado (sector_id,estado),
 INDEX idx_reportes_usuario (usuario_id), INDEX idx_reportes_creado (creado_en)
) ENGINE=InnoDB;

CREATE TABLE atenciones (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, reporte_id BIGINT UNSIGNED NOT NULL,
 atendido_por BIGINT UNSIGNED NOT NULL, estado_anterior ENUM('pendiente','en_atencion','atendido') NOT NULL,
 estado_nuevo ENUM('pendiente','en_atencion','atendido') NOT NULL, comentario TEXT,
 atendido_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (reporte_id) REFERENCES reportes(id) ON DELETE CASCADE ON UPDATE CASCADE,
 FOREIGN KEY (atendido_por) REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 INDEX idx_atenciones_reporte_fecha (reporte_id,atendido_en)
) ENGINE=InnoDB;
