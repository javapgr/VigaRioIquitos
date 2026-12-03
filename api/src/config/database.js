import mysql from 'mysql2/promise';
import { env } from './env.js';

export const pool = mysql.createPool({ ...env.db, dateStrings: ['DATETIME', 'TIMESTAMP'], waitForConnections: true, connectionLimit: 10, namedPlaceholders: true });
pool.on('connection', (connection) => {
  connection.query('SET time_zone = ?', [env.db.timezone]);
});
