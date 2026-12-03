import { AppError } from './errors.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return next(new AppError(422, 'VALIDACION', 'Los datos enviados no son validos', result.error.issues));
    req.body = result.data;
    next();
  };
}

export function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) return next(new AppError(422, 'VALIDACION', 'Los parametros de consulta no son validos', result.error.issues));
    res.locals.query = result.data;
    next();
  };
}

export function validateParams(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.params);
    if (!result.success) return next(new AppError(422, 'VALIDACION', 'Los parametros de ruta no son validos', result.error.issues));
    req.params = result.data;
    next();
  };
}
