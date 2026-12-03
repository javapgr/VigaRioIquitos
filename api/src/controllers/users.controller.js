import { getUsers, changeUser } from '../services/users.service.js';

export async function listUsersController(req, res) {
  const query = res.locals.query ?? {};
  res.json({ usuarios: await getUsers({ rol: query.rol, activo: query.activo }) });
}

export async function updateUserController(req, res) {
  res.json({ usuario: await changeUser({ actorId: req.user.id, targetId: req.params.id, changes: req.body }) });
}
