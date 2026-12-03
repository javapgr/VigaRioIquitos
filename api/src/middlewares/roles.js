import { AppError } from './errors.js';

export const requireRoles = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.rol)) return next(new AppError(403, 'PROHIBIDO', 'No tienes permisos para esta operacion'));
  next();
};
