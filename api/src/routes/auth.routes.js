import { Router } from 'express';
import { z } from 'zod';
import { loginController, profileController, registerController } from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validation.js';

const credentials = z.object({ email: z.string().email(), password: z.string().min(8) });
const registration = credentials.extend({ nombre: z.string().trim().min(2).max(120) });
export const authRouter = Router();
authRouter.post('/registro', validateBody(registration), registerController);
authRouter.post('/login', validateBody(credentials), loginController);
authRouter.get('/perfil', requireAuth, profileController);
