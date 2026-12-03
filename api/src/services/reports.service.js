import { AppError } from '../middlewares/errors.js';
import { createReport, findReport, listAttentions, listReports, changeReportStatus } from '../repositories/reports.repository.js';

export async function createReportService({ actor, sectorId, tipo, descripcion }) {
  if (actor.rol !== 'vecino') throw new AppError(403, 'PROHIBIDO', 'Solo los vecinos pueden crear reportes');
  try { return await createReport({ usuarioId: actor.id, sectorId, tipo, descripcion }); }
  catch (error) { if (error.code === 'ER_NO_REFERENCED_ROW_2') throw new AppError(404, 'SECTOR_NO_ENCONTRADO', 'El sector no existe'); throw error; }
}

export async function listReportsService({ actor, filters }) {
  return listReports({ page: filters.page, limit: filters.limit, estado: filters.estado, tipo: filters.tipo, sectorId: filters.sector, usuarioId: actor.rol === 'vecino' ? actor.id : undefined });
}

export async function getReportService({ actor, reportId }) {
  const report = await findReport(reportId);
  if (!report) throw new AppError(404, 'REPORTE_NO_ENCONTRADO', 'El reporte no existe');
  if (actor.rol === 'vecino' && report.usuario_id !== actor.id) throw new AppError(403, 'PROHIBIDO', 'No tienes acceso a este reporte');
  return report;
}

export async function getAttentionsService({ actor, reportId }) {
  await getReportService({ actor, reportId });
  return listAttentions(reportId);
}

export async function changeStatusService({ actor, reportId, estado, comentario }) {
  const report = await getReportService({ actor, reportId });
  if (actor.rol !== 'brigadista') throw new AppError(403, 'PROHIBIDO', 'Solo los brigadistas pueden cambiar el estado');
  const result = await changeReportStatus({ reportId: report.id, actorId: actor.id, estado, comentario });
  if (result.invalidTransition) throw new AppError(422, 'TRANSICION_INVALIDA', `No se puede pasar de ${result.current} a ${estado}`);
  return result.report;
}
