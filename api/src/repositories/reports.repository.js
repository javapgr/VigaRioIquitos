import { pool } from '../config/database.js';
import { mapDateFields } from '../utils/dates.js';

const reportColumns = 'r.id,r.usuario_id,r.sector_id,s.nombre sector,s.rio,r.tipo,r.descripcion,r.estado,r.creado_en,r.actualizado_en';

export async function createReport({ usuarioId, sectorId, tipo, descripcion }) {
  const [result] = await pool.execute('INSERT INTO reportes (usuario_id,sector_id,tipo,descripcion) VALUES (?,?,?,?)', [usuarioId, sectorId, tipo, descripcion]);
  const [rows] = await pool.execute(`SELECT ${reportColumns} FROM reportes r JOIN sectores s ON s.id=r.sector_id WHERE r.id=?`, [result.insertId]);
  return rows[0] ? mapDateFields(rows[0], ['creado_en', 'actualizado_en']) : undefined;
}

export async function listReports({ usuarioId, estado, tipo, sectorId, page, limit }) {
  const filters = [];
  const values = [];
  if (usuarioId) { filters.push('r.usuario_id=?'); values.push(usuarioId); }
  if (estado) { filters.push('r.estado=?'); values.push(estado); }
  if (tipo) { filters.push('r.tipo=?'); values.push(tipo); }
  if (sectorId) { filters.push('r.sector_id=?'); values.push(sectorId); }
  const where = filters.length ? ` WHERE ${filters.join(' AND ')}` : '';
  const offset = (page - 1) * limit;
  const [rows] = await pool.execute(`SELECT ${reportColumns} FROM reportes r JOIN sectores s ON s.id=r.sector_id${where} ORDER BY r.creado_en DESC LIMIT ? OFFSET ?`, [...values, limit, offset]);
  const [count] = await pool.execute(`SELECT COUNT(*) total FROM reportes r${where}`, values);
  return { rows: rows.map((row) => mapDateFields(row, ['creado_en', 'actualizado_en'])), total: count[0].total };
}

export async function findReport(id) {
  const [rows] = await pool.execute(`SELECT ${reportColumns} FROM reportes r JOIN sectores s ON s.id=r.sector_id WHERE r.id=?`, [id]);
  return rows[0] ? mapDateFields(rows[0], ['creado_en', 'actualizado_en']) : null;
}

export async function listAttentions(reportId) {
  const [rows] = await pool.execute('SELECT a.id,a.reporte_id,a.atendido_por,u.nombre atendido_por_nombre,a.estado_anterior,a.estado_nuevo,a.comentario,a.atendido_en FROM atenciones a JOIN usuarios u ON u.id=a.atendido_por WHERE a.reporte_id=? ORDER BY a.atendido_en ASC', [reportId]);
  return rows.map((row) => mapDateFields(row, ['atendido_en']));
}

export async function changeReportStatus({ reportId, actorId, estado, comentario }) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [reports] = await connection.execute('SELECT id,usuario_id,estado FROM reportes WHERE id=? FOR UPDATE', [reportId]);
    const report = reports[0];
    if (!report) { await connection.rollback(); return null; }
    const allowed = { pendiente: ['en_atencion'], en_atencion: ['atendido'], atendido: [] };
    if (!allowed[report.estado]?.includes(estado)) { await connection.rollback(); return { invalidTransition: true, current: report.estado }; }
    await connection.execute('UPDATE reportes SET estado=? WHERE id=?', [estado, reportId]);
    await connection.execute('INSERT INTO atenciones (reporte_id,atendido_por,estado_anterior,estado_nuevo,comentario) VALUES (?,?,?,?,?)', [reportId, actorId, report.estado, estado, comentario ?? null]);
    await connection.commit();
    return { report: await findReport(reportId), previousStatus: report.estado };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
