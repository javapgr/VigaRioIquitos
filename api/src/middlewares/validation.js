import { AppError } from './errors.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return next(new AppError(422, 'VALIDACION', 'Los datos enviados no son validos', result.error.issues));
    req.body = result.data;
    next();
  };
}
