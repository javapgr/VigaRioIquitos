import { getUsers, changeUser } from '../services/users.service.js';

export async function listUsersController(req, res) {
  const activo = req.query.activo === undefined ? undefined : req.query.activo === 'true';
  res.json({ usuarios: await getUsers({ rol: req.query.rol, activo }) });
}

export async function updateUserController(req, res) {
  res.json({ usuario: await changeUser({ actorId: req.user.id, targetId: req.params.id, changes: req.body }) });
}
