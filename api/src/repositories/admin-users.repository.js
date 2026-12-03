import { pool } from '../config/database.js';

const columns = 'id,nombre,email,rol,activo,creado_en,actualizado_en';

export async function listUsers({ rol, activo }) {
  const filters = [];
  const values = [];
  if (rol) { filters.push('rol = ?'); values.push(rol); }
  if (activo !== undefined) { filters.push('activo = ?'); values.push(activo); }
  const where = filters.length ? ` WHERE ${filters.join(' AND ')}` : '';
  const [rows] = await pool.execute(`SELECT ${columns} FROM usuarios${where} ORDER BY creado_en DESC`, values);
  return rows;
}

export async function updateUser(id, changes) {
  const fields = [];
  const values = [];
  if (changes.rol !== undefined) { fields.push('rol = ?'); values.push(changes.rol); }
  if (changes.activo !== undefined) { fields.push('activo = ?'); values.push(changes.activo); }
  values.push(id);
  const [result] = await pool.execute(`UPDATE usuarios SET ${fields.join(', ')} WHERE id = ?`, values);
  if (!result.affectedRows) return null;
  const [rows] = await pool.execute(`SELECT ${columns} FROM usuarios WHERE id = ?`, [id]);
  return rows[0] ?? null;
}
