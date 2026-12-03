import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middlewares/auth.js';
import { requireRoles } from '../middlewares/roles.js';
import { validateBody } from '../middlewares/validation.js';
import { createSectorController,listSectorsController,updateSectorController,deleteSectorController } from '../controllers/sectors.controller.js';
const sector=z.object({nombre:z.string().trim().min(2).max(120),distrito:z.string().trim().min(2).max(100),provincia:z.string().trim().min(2).max(100).default('Maynas'),rio:z.string().trim().min(2).max(80).default('Amazonas'),cota:z.coerce.number(),latitud:z.coerce.number().optional(),longitud:z.coerce.number().optional()});
const update=z.object({nombre:z.string().trim().min(2).max(120),distrito:z.string().trim().min(2).max(100),provincia:z.string().trim().min(2).max(100),rio:z.string().trim().min(2).max(80),cota:z.coerce.number(),latitud:z.coerce.number(),longitud:z.coerce.number(),activo:z.boolean()}).partial().refine((value)=>Object.keys(value).length>0,'Debe enviar al menos un cambio');
export const sectorsRouter=Router();sectorsRouter.use(requireAuth);sectorsRouter.get('/',listSectorsController);sectorsRouter.post('/',requireRoles('admin'),validateBody(sector),createSectorController);sectorsRouter.patch('/:id',requireRoles('admin'),validateBody(update),updateSectorController);sectorsRouter.put('/:id',requireRoles('admin'),validateBody(update),updateSectorController);sectorsRouter.delete('/:id',requireRoles('admin'),deleteSectorController);
