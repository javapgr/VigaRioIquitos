import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';

const runIntegration = process.env.RUN_DB_TESTS === 'true';
process.env.JWT_SECRET ??= 'test-secret-with-more-than-16-chars';
process.env.DB_NAME ??= 'vigia_rio';
const { app } = await import('../src/app.js');
const { pool } = await import('../src/config/database.js');
const suite = runIntegration ? describe : describe.skip;

suite('QA-BE-002: regresiones de integracion MySQL 8', () => {
  const suffix = `${Date.now()}${Math.floor(Math.random() * 10000)}`;
  const users = {
    vecinoA: `qa002.a.${suffix}@example.com`,
    vecinoB: `qa002.b.${suffix}@example.com`,
    concurrent: `qa002.concurrent.${suffix}@example.com`
  };
  let adminToken;
  let vecinoAToken;
  let vecinoBToken;
  let adminId;
  const password = 'password';

  async function login(email) {
    const response = await request(app).post('/api/auth/login').send({ email, password });
    expect(response.status).toBe(200);
    return response.body.token;
  }

  async function register(email, nombre) {
    const response = await request(app).post('/api/auth/registro').send({ nombre, email, password });
    expect(response.status).toBe(201);
    return response.body;
  }

  beforeAll(async () => {
    const hash = await bcrypt.hash(password, 4);
    await pool.execute('UPDATE usuarios SET password_hash=? WHERE email=?', [hash, 'admin01@vigiar.io']);
    await pool.execute('UPDATE usuarios SET password_hash=? WHERE email=?', [hash, 'brigadista01@vigiar.io']);
    const admin = await request(app).post('/api/auth/login').send({ email: 'admin01@vigiar.io', password });
    expect(admin.status).toBe(200);
    adminToken = admin.body.token;
    adminId = admin.body.usuario.id;
    vecinoAToken = (await register(users.vecinoA, 'QA 002 A')).token;
    vecinoBToken = (await register(users.vecinoB, 'QA 002 B')).token;
  });

  afterAll(async () => {
    await pool.execute('DELETE a FROM atenciones a JOIN reportes r ON r.id=a.reporte_id JOIN usuarios u ON u.id=r.usuario_id WHERE u.email LIKE ?', [`qa002.%${suffix}@example.com`]);
    await pool.execute('DELETE r FROM reportes r JOIN usuarios u ON u.id=r.usuario_id WHERE u.email LIKE ?', [`qa002.%${suffix}@example.com`]);
    await pool.execute('DELETE FROM usuarios WHERE email IN (?,?,?)', [users.vecinoA, users.vecinoB, users.concurrent]);
    await pool.query('DROP TRIGGER IF EXISTS qa_be_002_fail_attention');
  });

  it('revoca token existente y rechaza login después de desactivar usuario', async () => {
    const email = `qa002.revoke.${suffix}@example.com`;
    const registered = await register(email, 'QA Revocacion');
    const before = await request(app).get('/api/auth/perfil').set('Authorization', `Bearer ${registered.token}`);
    expect(before.status).toBe(200);
    const user = (await pool.execute('SELECT id FROM usuarios WHERE email=?', [email]))[0][0];
    const disabled = await request(app).patch(`/api/usuarios/${user.id}`).set('Authorization', `Bearer ${adminToken}`).send({ activo: false });
    expect(disabled.status).toBe(200);
    const oldToken = await request(app).get('/api/auth/perfil').set('Authorization', `Bearer ${registered.token}`);
    expect(oldToken.status).toBe(401);
    const loginAfter = await request(app).post('/api/auth/login').send({ email, password });
    expect(loginAfter.status).toBe(401);
    await pool.execute('DELETE FROM usuarios WHERE id=?', [user.id]);
  });

  it('resuelve registro concurrente con una sola fila persistida', async () => {
    const responses = await Promise.all([
      request(app).post('/api/auth/registro').send({ nombre: 'QA Concurrente 1', email: users.concurrent, password }),
      request(app).post('/api/auth/registro').send({ nombre: 'QA Concurrente 2', email: users.concurrent, password })
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
    const [rows] = await pool.execute('SELECT COUNT(*) total FROM usuarios WHERE email=?', [users.concurrent]);
    expect(Number(rows[0].total)).toBe(1);
  });

  it('conserva historial sin sector y aísla alertas de sectores', async () => {
    const reading = await request(app).post('/api/lecturas').set('Authorization', `Bearer ${adminToken}`).send({ rio: 'Amazonas', nivel: 7, medidoEn: '2026-01-15T12:00:00.000Z', fuente: 'qa-be-002' });
    expect(reading.status).toBe(201);
    const history = await request(app).get('/api/lecturas?rio=Amazonas').set('Authorization', `Bearer ${adminToken}`);
    expect(history.status).toBe(200);
    expect(history.body.lecturas.some((row) => row.id === reading.body.resultado.lecturaId && row.sector_id === null)).toBe(true);

    const [before] = await pool.execute('SELECT COUNT(*) total FROM alertas WHERE sector_id=2 AND activa=TRUE');
    const sectorReading = await request(app).post('/api/lecturas').set('Authorization', `Bearer ${adminToken}`).send({ sectorId: 1, rio: 'Amazonas', nivel: 7, medidoEn: '2026-01-15T12:01:00.000Z', fuente: 'qa-be-002' });
    expect(sectorReading.status).toBe(201);
    const [after] = await pool.execute('SELECT COUNT(*) total FROM alertas WHERE sector_id=2 AND activa=TRUE');
    expect(Number(after[0].total)).toBe(Number(before[0].total));
  });

  it('filtra el historial por sector y rechaza sectores inexistentes', async () => {
    const matching = await request(app).get('/api/lecturas?sectorId=1').set('Authorization', `Bearer ${adminToken}`);
    expect(matching.status).toBe(200);
    expect(matching.body.lecturas.every((row) => row.sector_id === 1)).toBe(true);
    const missing = await request(app).get('/api/lecturas?sectorId=999999').set('Authorization', `Bearer ${adminToken}`);
    expect(missing.status).toBe(200);
    expect(missing.body.lecturas).toEqual([]);
  });

  it('expone preflight CORS solo para origen autorizado', async () => {
    const allowed = await request(app).options('/api/lecturas').set('Origin', 'http://localhost:5173');
    expect(allowed.status).toBe(204);
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    const denied = await request(app).options('/api/lecturas').set('Origin', 'http://evil.example');
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('preserva DATETIME UTC en lecturas y convierte el TIMESTAMP de alertas desde la sesión', async () => {
    const sent = '2035-01-15T12:34:56.789-05:00';
    const instant = new Date(sent).toISOString();
    const headers = { Authorization: `Bearer ${adminToken}` };
    const river = `QA-fechas-${suffix}`;
    const [sector] = await pool.execute(
      "INSERT INTO sectores (nombre,distrito,rio,cota) VALUES (?,'Iquitos',?,117)",
      [river, river]
    );
    const sectorId = sector.insertId;
    try {
      const created = await request(app).post('/api/lecturas').set(headers)
        .send({ rio: river, sectorId, nivel: 150, medidoEn: sent, fuente: 'qa-be-002-instant' }).expect(201);
      const id = created.body.resultado.lecturaId;

      const history = await request(app).get(`/api/lecturas?sectorId=${sectorId}`).set(headers).expect(200);
      expect(history.body.lecturas.find((row) => row.id === id).medido_en).toBe(instant);

      const { body: { estadisticas } } = await request(app).get(`/api/estadisticas?rio=${river}`).set(headers).expect(200);
      expect(estadisticas.lecturasRecientes.find((row) => row.id === id).medido_en).toBe(instant);
      expect(estadisticas.resumen.find((row) => row.sector_id === sectorId).ultima_lectura).toBe(instant);
      expect(estadisticas.niveles.some((row) => row.fecha === '2035-01-15')).toBe(true);

      const { body: { alertas } } = await request(app).get('/api/alertas').set(headers).expect(200);
      const alert = alertas.find((row) => row.lectura_id === id);
      const [[stored]] = await pool.execute('SELECT UNIX_TIMESTAMP(creada_en) epoch FROM alertas WHERE id=?', [alert.id]);
      expect(alert.creada_en).toBe(new Date(stored.epoch * 1000).toISOString());
    } finally {
      await pool.execute('DELETE FROM alertas WHERE sector_id=?', [sectorId]);
      await pool.execute('DELETE FROM lecturas_nivel WHERE sector_id=?', [sectorId]);
      await pool.execute('DELETE FROM sectores WHERE id=?', [sectorId]);
    }
  });

  it('devuelve en UTC todas las fechas de los reportes y del historial de atención', async () => {
    const headers = { Authorization: `Bearer ${vecinoAToken}` };
    const created = await request(app).post('/api/reportes').set(headers)
      .send({ sectorId: 1, tipo: 'otro', descripcion: 'Reporte con fechas UTC' }).expect(201);
    const { id } = created.body.reporte;
    const readStoredDates = async () => {
      const [[row]] = await pool.execute(
        'SELECT UNIX_TIMESTAMP(creado_en) creado, UNIX_TIMESTAMP(actualizado_en) actualizado FROM reportes WHERE id=?',
        [id]
      );
      return {
        creado_en: new Date(row.creado * 1000).toISOString(),
        actualizado_en: new Date(row.actualizado * 1000).toISOString()
      };
    };
    expect(created.body.reporte).toMatchObject(await readStoredDates());

    const brigadista = await login('brigadista01@vigiar.io');
    const transition = await request(app).patch(`/api/reportes/${id}/estado`)
      .set('Authorization', `Bearer ${brigadista}`).send({ estado: 'en_atencion' }).expect(200);
    const expected = await readStoredDates();
    expect(transition.body.reporte).toMatchObject(expected);
    const detail = await request(app).get(`/api/reportes/${id}`).set(headers).expect(200);
    expect(detail.body.reporte).toMatchObject(expected);
    const list = await request(app).get('/api/reportes?limit=100').set(headers).expect(200);
    expect(list.body.reportes.find((row) => row.id === id)).toMatchObject(expected);

    const history = await request(app).get(`/api/reportes/${id}/atenciones`).set(headers).expect(200);
    const [attention] = history.body.atenciones;
    const [[stored]] = await pool.execute('SELECT UNIX_TIMESTAMP(atendido_en) epoch FROM atenciones WHERE id=?', [attention.id]);
    expect(attention.atendido_en).toBe(new Date(stored.epoch * 1000).toISOString());
  });

  it('conserva el corte diario de Lima con un servidor MySQL UTC', async () => {
    const created = await request(app).post('/api/reportes').set('Authorization', `Bearer ${vecinoAToken}`)
      .send({ sectorId: 1, tipo: 'otro', descripcion: 'Reporte para corte diario de Lima' }).expect(201);
    const [[brigadista]] = await pool.execute('SELECT id FROM usuarios WHERE email=?', ['brigadista01@vigiar.io']);
    const [[boundary]] = await pool.execute(
      "SELECT TIMESTAMPDIFF(SECOND, '1970-01-01', DATE(UTC_TIMESTAMP() - INTERVAL 5 HOUR) + INTERVAL 5 HOUR) epoch"
    );
    await pool.execute(
      "INSERT INTO atenciones (reporte_id,atendido_por,estado_anterior,estado_nuevo,atendido_en) VALUES (?,?,'en_atencion','atendido',FROM_UNIXTIME(?)), (?,?,'en_atencion','atendido',FROM_UNIXTIME(?))",
      [created.body.reporte.id, brigadista.id, boundary.epoch - 1, created.body.reporte.id, brigadista.id, boundary.epoch]
    );
    await expect.poll(async () => {
      const stats = await request(app).get('/api/estadisticas').set('Authorization', `Bearer ${adminToken}`).expect(200);
      const [[expected]] = await pool.execute(
        "SELECT COUNT(*) total FROM atenciones WHERE estado_nuevo='atendido' AND UNIX_TIMESTAMP(atendido_en)>=? AND UNIX_TIMESTAMP(atendido_en)<?",
        [boundary.epoch, boundary.epoch + 86400]
      );
      return stats.body.estadisticas.atendidosHoy - expected.total;
    }).toBe(0);
  });

  it('mantiene aislamiento de reportes entre vecinos', async () => {
    const created = await request(app).post('/api/reportes').set('Authorization', `Bearer ${vecinoAToken}`).send({ sectorId: 1, tipo: 'otro', descripcion: 'Reporte aislado QA BE 002' });
    expect(created.status).toBe(201);
    const id = created.body.reporte.id;
    const list = await request(app).get('/api/reportes').set('Authorization', `Bearer ${vecinoBToken}`);
    expect(list.status).toBe(200);
    expect(list.body.reportes.some((report) => report.id === id)).toBe(false);
    const detail = await request(app).get(`/api/reportes/${id}`).set('Authorization', `Bearer ${vecinoBToken}`);
    expect(detail.status).toBe(403);
  });

  it('libera bloqueo tras transicion invalida y revierte fallo de atencion', async () => {
    const created = await request(app).post('/api/reportes').set('Authorization', `Bearer ${vecinoAToken}`).send({ sectorId: 1, tipo: 'residuos', descripcion: 'Bloqueo y rollback QA BE 002' });
    const id = created.body.reporte.id;
    const brigadista = await login('brigadista01@vigiar.io');
    const invalid = await request(app).patch(`/api/reportes/${id}/estado`).set('Authorization', `Bearer ${brigadista}`).send({ estado: 'atendido' });
    expect(invalid.status).toBe(422);
    const valid = await request(app).patch(`/api/reportes/${id}/estado`).set('Authorization', `Bearer ${brigadista}`).send({ estado: 'en_atencion' });
    expect(valid.status).toBe(200);
    await pool.query("CREATE TRIGGER qa_be_002_fail_attention BEFORE INSERT ON atenciones FOR EACH ROW BEGIN IF NEW.comentario = 'QA-FAIL-ROLLBACK' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='qa rollback'; END IF; END");
    const failed = await request(app).patch(`/api/reportes/${id}/estado`).set('Authorization', `Bearer ${brigadista}`).send({ estado: 'atendido', comentario: 'QA-FAIL-ROLLBACK' });
    expect(failed.status).toBe(500);
    await pool.query('DROP TRIGGER qa_be_002_fail_attention');
    const [report] = await pool.execute('SELECT estado FROM reportes WHERE id=?', [id]);
    const [history] = await pool.execute('SELECT estado_nuevo FROM atenciones WHERE reporte_id=? ORDER BY id', [id]);
    expect(report[0].estado).toBe('en_atencion');
    expect(history.map((row) => row.estado_nuevo)).toEqual(['en_atencion']);
    const retry = await request(app).patch(`/api/reportes/${id}/estado`).set('Authorization', `Bearer ${brigadista}`).send({ estado: 'atendido' });
    expect(retry.status).toBe(200);
  });

  it('comprueba limite, desempate, promedios, cruce y filtros contra SQL', async () => {
    for (let index = 0; index < 16; index += 1) {
      await pool.execute('INSERT INTO lecturas_nivel (rio,sector_id,nivel,medido_en,fuente,registrado_por) VALUES (?,?,?,?,?,?)', ['QA-RIO', 1, index, '2026-01-20 10:00:00', 'qa-be-002', adminId]);
    }
    const stats = await request(app).get('/api/estadisticas?rio=QA-RIO').set('Authorization', `Bearer ${adminToken}`);
    expect(stats.status).toBe(200);
    const [expectedReadings] = await pool.execute('SELECT id,nivel FROM lecturas_nivel WHERE rio=? ORDER BY medido_en DESC,id DESC LIMIT 15', ['QA-RIO']);
    expect(stats.body.estadisticas.lecturasRecientes.map((row) => [row.id, Number(row.nivel)])).toEqual(expectedReadings.map((row) => [row.id, Number(row.nivel)]));
    const [expectedAverage] = await pool.execute('SELECT tipo,ROUND(AVG(TIMESTAMPDIFF(MINUTE,r.creado_en,p.primera_atencion)),2) promedio FROM reportes r JOIN (SELECT reporte_id,MIN(atendido_en) primera_atencion FROM atenciones GROUP BY reporte_id) p ON p.reporte_id=r.id GROUP BY tipo ORDER BY tipo');
    expect(stats.body.estadisticas.promedioAtencionPorTipo.map((row) => [row.tipo, Number(row.promedio_minutos_hasta_primera_atencion)])).toEqual(expectedAverage.map((row) => [row.tipo, Number(row.promedio)]));
    const [expectedCross] = await pool.execute('SELECT tipo,estado,COUNT(*) total FROM reportes GROUP BY tipo,estado ORDER BY tipo,estado');
    expect(stats.body.estadisticas.reportesPorTipoEstado).toEqual(expectedCross);
    const noMatch = await request(app).get('/api/estadisticas?rio=NO_EXISTE_QA').set('Authorization', `Bearer ${adminToken}`);
    expect(noMatch.body.estadisticas.resumen).toEqual([]);
  });
});
