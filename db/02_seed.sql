-- VigiaRio Iquitos - BE-01 seed data
USE vigia_rio;
SET @test_hash = '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
INSERT INTO usuarios (nombre,email,password_hash,rol) VALUES
('Admin 01','admin01@vigiar.io',@test_hash,'admin'),('Admin 02','admin02@vigiar.io',@test_hash,'admin'),('Admin 03','admin03@vigiar.io',@test_hash,'admin'),
('Brigadista 01','brigadista01@vigiar.io',@test_hash,'brigadista'),('Brigadista 02','brigadista02@vigiar.io',@test_hash,'brigadista'),('Brigadista 03','brigadista03@vigiar.io',@test_hash,'brigadista'),
('Vecino 01','vecino01@vigiar.io',@test_hash,'vecino'),('Vecino 02','vecino02@vigiar.io',@test_hash,'vecino'),('Vecino 03','vecino03@vigiar.io',@test_hash,'vecino'),
('PM QA 01','pmqa01@vigiar.io',@test_hash,'pm_qa'),('PM QA 02','pmqa02@vigiar.io',@test_hash,'pm_qa'),('PM QA 03','pmqa03@vigiar.io',@test_hash,'pm_qa');
INSERT INTO sectores (nombre,distrito,provincia,rio,cota,latitud,longitud) VALUES
('Punchana Norte','Punchana','Maynas','Amazonas',117.00,-3.7010,-73.2560),('Bellavista Nanay','Punchana','Maynas','Nanay',116.50,-3.6750,-73.2470),
('Belen Bajo','Belen','Maynas','Amazonas',116.00,-3.7610,-73.2500),('Belen Mercado','Belen','Maynas','Itaya',116.20,-3.7550,-73.2470),
('Iquitos Malecon','Iquitos','Maynas','Amazonas',117.50,-3.7480,-73.2470),('Iquitos Puerto','Iquitos','Maynas','Itaya',117.20,-3.7500,-73.2450),
('San Juan Sur','San Juan Bautista','Maynas','Nanay',116.80,-3.7950,-73.2600),('Quistococha','San Juan Bautista','Maynas','Itaya',116.40,-3.8350,-73.3200),
('Tamshiyacu Centro','Fernando Lores','Maynas','Amazonas',115.90,-4.0000,-73.1600),('Nauta Puerto','Nauta','Loreto','Amazonas',115.50,-4.5100,-73.5800);
INSERT INTO lecturas_nivel (rio,sector_id,nivel,medido_en,registrado_por) VALUES
('Amazonas',1,117.10,'2026-01-01 08:00:00',1),('Nanay',2,116.00,'2026-01-01 08:10:00',4),('Amazonas',3,116.30,'2026-01-01 08:20:00',1),('Itaya',4,115.60,'2026-01-01 08:30:00',4),('Amazonas',5,117.00,'2026-01-01 08:40:00',1),
('Itaya',6,116.70,'2026-01-01 08:50:00',4),('Nanay',7,116.00,'2026-01-01 09:00:00',1),('Itaya',8,115.20,'2026-01-01 09:10:00',4),('Amazonas',9,115.00,'2026-01-01 09:20:00',1),('Amazonas',10,114.20,'2026-01-01 09:30:00',4),
('Amazonas',1,117.30,'2026-01-02 08:00:00',1),('Amazonas',3,116.60,'2026-01-02 08:20:00',4),('Amazonas',5,117.80,'2026-01-02 08:40:00',1),('Nanay',7,116.60,'2026-01-02 09:00:00',4),('Amazonas',10,115.70,'2026-01-02 09:30:00',1);
INSERT INTO alertas (sector_id,lectura_id,color,nivel,diferencia_cota,activa) VALUES
(1,1,'roja',117.10,0.10,TRUE),(3,3,'roja',116.30,0.30,FALSE),(5,5,'naranja',117.00,-0.50,FALSE),(7,7,'amarilla',116.00,-0.80,TRUE),
(1,11,'roja',117.30,0.30,TRUE),(3,12,'roja',116.60,0.60,TRUE),(5,13,'roja',117.80,0.30,TRUE),(7,14,'naranja',116.60,-0.20,TRUE),(10,15,'naranja',115.70,0.20,TRUE);
INSERT INTO reportes (usuario_id,sector_id,tipo,descripcion,estado)
WITH RECURSIVE nums(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM nums WHERE n < 30)
SELECT 7 + MOD(n-1,3), 1 + MOD(n-1,10), ELT(1+MOD(n-1,4),'inundacion','desborde','residuos','otro'), CONCAT('Reporte de prueba ',n), ELT(1+MOD(n-1,3),'pendiente','en_atencion','atendido') FROM nums;
INSERT INTO atenciones (reporte_id,atendido_por,estado_anterior,estado_nuevo,comentario)
SELECT id,4,'pendiente','en_atencion','Brigada asignada.' FROM reportes WHERE estado IN ('en_atencion','atendido');
INSERT INTO atenciones (reporte_id,atendido_por,estado_anterior,estado_nuevo,comentario)
SELECT id,5,'en_atencion','atendido','Atencion completada.' FROM reportes WHERE estado='atendido';
