import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middlewares/auth.js';
import { requireRoles } from '../middlewares/roles.js';
import { validateBody } from '../middlewares/validation.js';
import { alertsController,historyController,publicAlertsController,readingController } from '../controllers/alerts.controller.js';
const reading=z.object({rio:z.string().trim().min(2).max(80),sectorId:z.coerce.number().int().positive().optional(),nivel:z.coerce.number(),medidoEn:z.coerce.date().transform(date=>date.toISOString().slice(0,23).replace('T',' ')),fuente:z.string().trim().max(80).default('manual')});
export const alertsRouter=Router();alertsRouter.post('/lecturas',requireAuth,requireRoles('admin','brigadista'),validateBody(reading),readingController);alertsRouter.get('/lecturas',requireAuth,historyController);alertsRouter.get('/alertas',requireAuth,alertsController);
alertsRouter.get('/alertas/publicas', publicAlertsController);
