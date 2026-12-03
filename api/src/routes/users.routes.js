import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middlewares/auth.js';
import { requireRoles } from '../middlewares/roles.js';
import { validateBody, validateParams, validateQuery } from '../middlewares/validation.js';
import { listUsersController, updateUserController } from '../controllers/users.controller.js';

const role = z.enum(['admin', 'brigadista', 'vecino', 'pm_qa']);
const updateSchema = z.object({ rol: role.optional(), activo: z.boolean().optional() }).refine((value) => Object.keys(value).length > 0, 'Debe enviar al menos un cambio');
const querySchema = z.object({ rol: role.optional(), activo: z.enum(['true','false']).transform((value) => value === 'true').optional() });
const idSchema = z.object({ id: z.coerce.number().int().positive() });
export const usersRouter = Router();
usersRouter.use(requireAuth, requireRoles('admin'));
usersRouter.get('/', validateQuery(querySchema), listUsersController);
usersRouter.patch('/:id', validateParams(idSchema), validateBody(updateSchema), updateUserController);
