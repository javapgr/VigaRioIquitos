import { createReportService, listReportsService, getReportService, getAttentionsService, changeStatusService } from '../services/reports.service.js';

export async function createReportController(req, res) {
  res.status(201).json({ reporte: await createReportService({ actor: req.user, ...req.body }) });
}

export async function listReportsController(req, res) {
  const result = await listReportsService({ actor: req.user, filters: res.locals.query ?? {} });
  res.json({ reportes: result.rows, paginacion: { pagina: res.locals.query.pagina, limite: res.locals.query.limite, total: result.total } });
}

export async function getReportController(req, res) {
  res.json({ reporte: await getReportService({ actor: req.user, reportId: req.params.id }) });
}

export async function listAttentionsController(req, res) {
  res.json({ atenciones: await getAttentionsService({ actor: req.user, reportId: req.params.id }) });
}

export async function changeStatusController(req, res) {
  res.json({ reporte: await changeStatusService({ actor: req.user, reportId: req.params.id, ...req.body }) });
}
