import { AppError } from '../middlewares/errors.js';
import { listUsers, updateUser } from '../repositories/admin-users.repository.js';

export async function getUsers(filters) { return listUsers(filters); }

export async function changeUser({ actorId, targetId, changes }) {
  if (String(actorId) === String(targetId) && changes.activo === false) throw new AppError(422, 'OPERACION_INVALIDA', 'Un administrador no puede desactivarse a si mismo');
  const user = await updateUser(targetId, changes);
  if (!user) throw new AppError(404, 'USUARIO_NO_ENCONTRADO', 'El usuario no existe');
  return user;
}
