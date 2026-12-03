-- VigiaRio Iquitos - BE-01 reporting view
USE vigia_rio;
CREATE OR REPLACE VIEW v_resumen_sector AS
SELECT s.id sector_id,s.nombre sector,s.distrito,s.rio,COUNT(DISTINCT l.id) total_lecturas,
MAX(l.nivel) ultimo_nivel,MAX(l.medido_en) ultima_lectura,
COUNT(DISTINCT CASE WHEN a.activa THEN a.id END) alertas_activas,COUNT(DISTINCT r.id) total_reportes,
COUNT(DISTINCT CASE WHEN r.estado='pendiente' THEN r.id END) reportes_pendientes,
ROUND(AVG(CASE WHEN p.atendido_en IS NOT NULL THEN TIMESTAMPDIFF(MINUTE,r.creado_en,p.atendido_en) END),2) promedio_minutos_hasta_primera_atencion
FROM sectores s LEFT JOIN lecturas_nivel l ON l.sector_id=s.id LEFT JOIN alertas a ON a.sector_id=s.id
LEFT JOIN reportes r ON r.sector_id=s.id
LEFT JOIN (SELECT reporte_id,MIN(atendido_en) atendido_en FROM atenciones GROUP BY reporte_id) p ON p.reporte_id=r.id
GROUP BY s.id,s.nombre,s.distrito,s.rio;
