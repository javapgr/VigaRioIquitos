import { pool } from '../config/database.js';
import { mapUtcDateTimeFields } from '../utils/dates.js';

export async function getStatistics({ sectorId, rio }) {
  const [resumen, alertasPorColor, reportesPendientes, atendidosHoy, niveles, lecturasRecientes, reportesPorTipo, reportesPorEstado, reportesPorTipoEstado, promedioAtencionPorTipo, promedioAtencion] = await Promise.all([
    pool.execute('SELECT * FROM v_resumen_sector WHERE (? IS NULL OR sector_id=?) AND (? IS NULL OR rio=?) ORDER BY sector_id', [sectorId ?? null, sectorId ?? null, rio ?? null, rio ?? null]),
    pool.execute('SELECT color,COUNT(*) total FROM alertas WHERE activa=TRUE GROUP BY color ORDER BY color'),
    pool.execute("SELECT COUNT(*) total FROM reportes WHERE estado='pendiente'"),
    pool.execute("SELECT COUNT(*) total FROM atenciones WHERE estado_nuevo='atendido' AND DATE(atendido_en)=CURRENT_DATE"),
    pool.execute('SELECT DATE(medido_en) fecha,ROUND(AVG(nivel),2) nivel_promedio,MIN(nivel) nivel_minimo,MAX(nivel) nivel_maximo FROM lecturas_nivel WHERE (? IS NULL OR sector_id=?) AND (? IS NULL OR rio=?) GROUP BY DATE(medido_en) ORDER BY fecha', [sectorId ?? null, sectorId ?? null, rio ?? null, rio ?? null]),
    pool.execute(`SELECT id,rio,sector_id,nivel,medido_en,fuente FROM (SELECT l.*,ROW_NUMBER() OVER (PARTITION BY l.rio ORDER BY l.medido_en DESC,l.id DESC) posicion FROM lecturas_nivel l WHERE (? IS NULL OR l.sector_id=?) AND (? IS NULL OR l.rio=?)) recientes WHERE posicion<=15 ORDER BY rio,medido_en DESC,id DESC`, [sectorId ?? null, sectorId ?? null, rio ?? null, rio ?? null]),
    pool.execute('SELECT tipo,COUNT(*) total FROM reportes GROUP BY tipo ORDER BY tipo'),
    pool.execute('SELECT estado,COUNT(*) total FROM reportes GROUP BY estado ORDER BY estado'),
    pool.execute('SELECT tipo,estado,COUNT(*) total FROM reportes GROUP BY tipo,estado ORDER BY tipo,estado'),
    pool.execute('SELECT tipo,ROUND(promedio_minutos_hasta_primera_atencion,2) promedio_minutos_hasta_primera_atencion,reportes_con_atencion FROM v_promedio_atencion_tipo ORDER BY tipo'),
    pool.execute("SELECT ROUND(AVG(TIMESTAMPDIFF(MINUTE,r.creado_en,a.atendido_en)),2) promedio_minutos FROM reportes r JOIN (SELECT reporte_id,MIN(atendido_en) atendido_en FROM atenciones GROUP BY reporte_id) a ON a.reporte_id=r.id")
  ]);
  return {
    resumen: resumen[0].map((row) => mapUtcDateTimeFields(row, ['ultima_lectura'])),
    alertasPorColor: alertasPorColor[0],
    reportesPendientes: reportesPendientes[0][0].total,
    atendidosHoy: atendidosHoy[0][0].total,
    niveles: niveles[0],
    lecturasRecientes: lecturasRecientes[0].map((row) => mapUtcDateTimeFields(row, ['medido_en'])),
    reportesPorTipo: reportesPorTipo[0],
    reportesPorEstado: reportesPorEstado[0],
    reportesPorTipoEstado: reportesPorTipoEstado[0],
    promedioAtencionPorTipo: promedioAtencionPorTipo[0],
    promedioAtencionMinutos: promedioAtencion[0][0].promedio_minutos
  };
}
