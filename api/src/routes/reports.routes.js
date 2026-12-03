import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middlewares/auth.js';
import { requireRoles } from '../middlewares/roles.js';
import { validateBody, validateParams, validateQuery } from '../middlewares/validation.js';
import { createReportController, listReportsController, getReportController, listAttentionsController, changeStatusController } from '../controllers/reports.controller.js';

const idSchema = z.object({ id: z.coerce.number().int().positive() });
const createSchema = z.object({ sectorId: z.coerce.number().int().positive(), tipo: z.enum(['inundacion', 'desborde', 'residuos', 'otro']), descripcion: z.string().trim().min(10).max(2000) });
const querySchema = z.object({ estado: z.enum(['pendiente', 'en_atencion', 'atendido']).optional(), tipo: z.enum(['inundacion', 'desborde', 'residuos', 'otro']).optional(), sector: z.coerce.number().int().positive().optional(), page: z.coerce.number().int().positive().default(1), limit: z.coerce.number().int().min(1).max(100).default(20) });
const statusSchema = z.object({ estado: z.enum(['en_atencion', 'atendido']), comentario: z.string().trim().max(2000).optional() });

export const reportsRouter = Router();
reportsRouter.use(requireAuth);
reportsRouter.post('/', requireRoles('vecino'), validateBody(createSchema), createReportController);
reportsRouter.get('/', requireRoles('admin', 'brigadista', 'vecino'), validateQuery(querySchema), listReportsController);
reportsRouter.get('/:id/atenciones', requireRoles('admin', 'brigadista', 'vecino'), validateParams(idSchema), listAttentionsController);
reportsRouter.get('/:id', requireRoles('admin', 'brigadista', 'vecino'), validateParams(idSchema), getReportController);
reportsRouter.patch('/:id/estado', requireRoles('brigadista'), validateParams(idSchema), validateBody(statusSchema), changeStatusController);
