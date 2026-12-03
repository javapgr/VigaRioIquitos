import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middlewares/auth.js';
import { requireRoles } from '../middlewares/roles.js';
import { validateQuery } from '../middlewares/validation.js';
import { statisticsController } from '../controllers/statistics.controller.js';

const querySchema = z.object({ sectorId: z.coerce.number().int().positive().optional(), rio: z.string().trim().min(2).max(80).optional() });
export const statisticsRouter = Router();
statisticsRouter.get('/', requireAuth, requireRoles('admin', 'pm_qa'), validateQuery(querySchema), statisticsController);
