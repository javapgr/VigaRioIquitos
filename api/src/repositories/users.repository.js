import { pool } from '../config/database.js';

export async function findUserByEmail(email) {
  const [rows] = await pool.execute('SELECT id,nombre,email,password_hash,rol,activo,creado_en FROM usuarios WHERE email = ? LIMIT 1', [email]);
  return rows[0] ?? null;
}

export async function findUserById(id) {
  const [rows] = await pool.execute('SELECT id,nombre,email,rol,activo,creado_en FROM usuarios WHERE id = ? LIMIT 1', [id]);
  return rows[0] ?? null;
}

export async function createUser({ nombre, email, passwordHash }) {
  const [result] = await pool.execute('INSERT INTO usuarios (nombre,email,password_hash,rol) VALUES (?,?,?,\'vecino\')', [nombre, email, passwordHash]);
  return findUserById(result.insertId);
}
