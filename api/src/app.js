import express from 'express';
import { authRouter } from './routes/auth.routes.js';
import { errorHandler, notFoundHandler } from './middlewares/errors.js';

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_req, res) => res.json({ estado: 'ok' }));
app.use('/api/auth', authRouter);
app.use(notFoundHandler);
app.use(errorHandler);
