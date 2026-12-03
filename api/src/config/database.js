import mysql from 'mysql2/promise';
import { env } from './env.js';

// TIMESTAMP is returned in the session zone. mysql2 decodes it using the same offset.
// Keep timezone-free DATE and DATETIME values as strings.
export const pool = mysql.createPool({ ...env.db, dateStrings: ['DATE', 'DATETIME'], waitForConnections: true, connectionLimit: 10, namedPlaceholders: true });
pool.on('connection', (connection) => {
  connection.query('SET time_zone = ?', [env.db.timezone === 'Z' ? '+00:00' : env.db.timezone]);
});
