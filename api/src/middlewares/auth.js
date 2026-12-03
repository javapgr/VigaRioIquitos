import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from './errors.js';
import { findUserById } from '../repositories/users.repository.js';

export async function requireAuth(req, _res, next) {
  let payload;
  try {
    const header = req.get('authorization');
    if (!header?.startsWith('Bearer ')) throw new AppError(401, 'NO_AUTORIZADO', 'Se requiere un Bearer token');
    const token = header.slice(7);
    payload = jwt.verify(token, env.jwt.secret);
  } catch (error) {
    if (error instanceof AppError) return next(error);
    next(new AppError(401, 'NO_AUTORIZADO', 'Token invalido o expirado'));
    return;
  }
  const user = await findUserById(payload.sub);
  if (!user || !user.activo) return next(new AppError(401, 'NO_AUTORIZADO', 'Usuario no encontrado o desactivado'));
  req.user = user;
  next();
}
