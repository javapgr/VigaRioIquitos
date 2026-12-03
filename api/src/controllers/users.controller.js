import { listUsers, updateUser } from '../repositories/admin-users.repository.js';
import { AppError } from '../middlewares/errors.js';

export async function listUsersController(req, res) {
  const activo = req.query.activo === undefined ? undefined : req.query.activo === 'true';
  res.json({ usuarios: await listUsers({ rol: req.query.rol, activo }) });
}

export async function updateUserController(req, res) {
  if (String(req.user.id) === String(req.params.id) && req.body.activo === false) {
    throw new AppError(422, 'OPERACION_INVALIDA', 'Un administrador no puede desactivarse a si mismo');
  }
  const user = await updateUser(req.params.id, req.body);
  if (!user) throw new AppError(404, 'USUARIO_NO_ENCONTRADO', 'El usuario no existe');
  res.json({ usuario: user });
}
