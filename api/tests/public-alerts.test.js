import { afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';

process.env.JWT_SECRET ??= 'test-secret-with-more-than-16-chars';
const { app } = await import('../src/app.js');
const { pool } = await import('../src/config/database.js');
const withDatabase = process.env.RUN_DB_TESTS === 'true' ? it : it.skip;

describe('alertas públicas', () => {
  afterAll(() => pool.end());

  withDatabase('devuelve solo los cinco campos permitidos de las 100 alertas activas más recientes', async () => {
    const [[sector]] = await pool.execute('SELECT id, nombre, rio FROM sectores WHERE activo = TRUE LIMIT 1');
    const [[brigadista]] = await pool.execute("SELECT id FROM usuarios WHERE rol = 'brigadista' LIMIT 1");
    const [{ insertId: lecturaId }] = await pool.execute(
      'INSERT INTO lecturas_nivel (rio, sector_id, nivel, medido_en, registrado_por) VALUES (?, ?, 10, ?, ?)',
      [sector.rio, sector.id, '2037-01-01 00:00:00', brigadista.id]
    );

    try {
      const alertas = Array.from({ length: 103 }, (_, i) => [
        sector.id, lecturaId, 'roja', i, 0, i !== 101,
        i === 102 ? '2037-01-01 00:00:00' : '2037-01-02 00:00:00'
      ]);
      await pool.query(
        'INSERT INTO alertas (sector_id, lectura_id, color, nivel, diferencia_cota, activa, creada_en) VALUES ?',
        [alertas]
      );
      const [[fecha]] = await pool.execute(
        'SELECT creada_en FROM alertas WHERE lectura_id = ? AND nivel = 100',
        [lecturaId]
      );

      const response = await request(app).get('/api/alertas/publicas?activa=false&limit=1000').expect(200);
      expect(response.body).toEqual({
        alertas: Array.from({ length: 100 }, (_, i) => ({
          sector: sector.nombre,
          rio: sector.rio,
          color: 'roja',
          nivel: (100 - i).toFixed(2),
          creada_en: fecha.creada_en.toISOString()
        }))
      });
    } finally {
      await pool.execute('DELETE FROM alertas WHERE lectura_id = ?', [lecturaId]);
      await pool.execute('DELETE FROM lecturas_nivel WHERE id = ?', [lecturaId]);
    }
  });

  it('mantiene protegidas las rutas existentes y rechaza escritura en la ruta pública', async () => {
    await request(app).get('/api/alertas?activa=false').expect(401);
    await request(app).get('/api/lecturas').expect(401);
    await request(app).post('/api/lecturas').expect(401);
    await request(app).get('/api/estadisticas').expect(401);
    await request(app).post('/api/alertas/publicas').expect(404);
  });
});
