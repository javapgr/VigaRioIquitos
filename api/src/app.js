import express from 'express';
import { authRouter } from './routes/auth.routes.js';
import { errorHandler, notFoundHandler } from './middlewares/errors.js';
import { usersRouter } from './routes/users.routes.js';
import { sectorsRouter } from './routes/sectors.routes.js';
import { alertsRouter } from './routes/alerts.routes.js';
import { statisticsRouter } from './routes/statistics.routes.js';

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_req, res) => res.json({ estado: 'ok' }));
app.use('/api/auth', authRouter);
app.use('/api/usuarios', usersRouter);
app.use('/api/sectores', sectorsRouter);
app.use('/api', alertsRouter);
app.use('/api/estadisticas', statisticsRouter);
app.use(notFoundHandler);
app.use(errorHandler);
