import { pool } from '../config/database.js';
import { mapUtcDateTimeFields } from '../utils/dates.js';
export async function readingHistory({rio,sectorId,desde,hasta}) { const filters=[];const values=[];if(rio){filters.push('l.rio=?');values.push(rio);}if(sectorId){filters.push('l.sector_id=?');values.push(sectorId);}if(desde){filters.push('l.medido_en>=?');values.push(desde);}if(hasta){filters.push('l.medido_en<=?');values.push(hasta);}const where=filters.length?` WHERE ${filters.join(' AND ')}`:'';const [rows]=await pool.execute(`SELECT l.id,l.sector_id,s.nombre sector,l.rio,l.nivel,l.medido_en,l.fuente FROM lecturas_nivel l LEFT JOIN sectores s ON s.id=l.sector_id AND s.rio=l.rio${where} ORDER BY l.medido_en DESC,l.id DESC`,values);return rows.map((row) => mapUtcDateTimeFields(row, ['medido_en'])); }
export async function activeAlerts(active=true) { const [rows]=await pool.execute('SELECT a.id,a.sector_id,s.nombre sector,s.rio,a.lectura_id,a.color,a.nivel,a.diferencia_cota,a.activa,a.creada_en FROM alertas a JOIN sectores s ON s.id=a.sector_id WHERE a.activa=? ORDER BY a.creada_en DESC',[active]);return rows; }

export async function listPublicAlerts() {
  const [rows] = await pool.execute(`
    SELECT s.nombre AS sector, s.rio, a.color, a.nivel, a.creada_en
    FROM alertas a
    JOIN sectores s ON s.id = a.sector_id
    WHERE a.activa = TRUE
    ORDER BY a.creada_en DESC, a.id DESC
    LIMIT 100
  `);
  return rows;
}
