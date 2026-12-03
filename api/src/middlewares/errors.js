export class AppError extends Error {
  constructor(status, error, mensaje, detalles = []) {
    super(mensaje);
    this.status = status;
    this.error = error;
    this.detalles = detalles;
  }
}

export function notFoundHandler(_req, _res, next) {
  next(new AppError(404, 'RUTA_NO_ENCONTRADA', 'La ruta solicitada no existe'));
}

export function errorHandler(error, _req, res, _next) {
  const status = error.status ?? 500;
  const body = { error: true, codigo: error.error ?? 'ERROR_INTERNO', mensaje: status === 500 ? 'Error interno del servidor' : error.message, detalles: error.detalles ?? [] };
  if (status === 500) console.error(error);
  res.status(status).json(body);
}
