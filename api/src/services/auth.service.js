import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { createUser, findUserByEmail } from '../repositories/users.repository.js';
import { AppError } from '../middlewares/errors.js';

const publicUser = ({ password_hash: _passwordHash, ...user }) => user;

function tokenFor(user) {
  return jwt.sign({ sub: String(user.id), rol: user.rol, email: user.email }, env.jwt.secret, { expiresIn: env.jwt.expiresIn });
}

export async function register({ nombre, email, password }) {
  if (await findUserByEmail(email)) throw new AppError(409, 'USUARIO_EXISTENTE', 'El correo ya esta registrado');
  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try { user = await createUser({ nombre, email, passwordHash }); }
  catch (error) { if (error.code === 'ER_DUP_ENTRY') throw new AppError(409, 'USUARIO_EXISTENTE', 'El correo ya esta registrado'); throw error; }
  return { usuario: publicUser(user), token: tokenFor(user) };
}

export async function login({ email, password }) {
  const user = await findUserByEmail(email);
  if (!user || !user.activo || !(await bcrypt.compare(password, user.password_hash))) throw new AppError(401, 'CREDENCIALES_INVALIDAS', 'Correo o contrasena incorrectos');
  return { usuario: publicUser(user), token: tokenFor(user) };
}

export function profile(user) {
  return { usuario: publicUser(user) };
}
