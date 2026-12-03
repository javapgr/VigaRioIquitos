import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middlewares/auth.js';
import { requireRoles } from '../middlewares/roles.js';
import { validateBody } from '../middlewares/validation.js';
import { createSectorController,listSectorsController,updateSectorController } from '../controllers/sectors.controller.js';
const sector=z.object({nombre:z.string().trim().min(2).max(120),distrito:z.string().trim().min(2).max(100),provincia:z.string().trim().min(2).max(100).default('Maynas'),rio:z.string().trim().min(2).max(80).default('Amazonas'),cota:z.coerce.number(),latitud:z.coerce.number().optional(),longitud:z.coerce.number().optional()});
const update=sector.partial().extend({activo:z.boolean().optional()});
export const sectorsRouter=Router();sectorsRouter.use(requireAuth);sectorsRouter.get('/',listSectorsController);sectorsRouter.post('/',requireRoles('admin'),validateBody(sector),createSectorController);sectorsRouter.patch('/:id',requireRoles('admin'),validateBody(update),updateSectorController);
