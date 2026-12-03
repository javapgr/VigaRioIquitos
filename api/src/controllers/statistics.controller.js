import { getStatistics } from '../repositories/statistics.repository.js';

export async function statisticsController(req, res) {
  res.json({ estadisticas: await getStatistics(res.locals.query ?? {}) });
}
