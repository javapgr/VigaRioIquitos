import { describe, expect, it } from 'vitest';
import request from 'supertest';

const runIntegration = process.env.RUN_DB_TESTS === 'true';
process.env.JWT_SECRET ??= 'test-secret-with-more-than-16-chars';
process.env.DB_NAME ??= 'vigia_rio';

const { app } = await import('../src/app.js');
const integration = runIntegration ? describe : describe.skip;

integration('integracion critica con MySQL', () => {
  let vecinoToken;
  let adminToken;
  const email = `qa.integration.${Date.now()}@example.com`;

  it('persiste registro, login y perfil sin exponer password_hash', async () => {
    const registro = await request(app).post('/api/auth/registro').send({
      nombre: 'QA Integracion',
      email,
      password: 'password-segura'
    });
    expect(registro.status).toBe(201);
    expect(registro.body.usuario).not.toHaveProperty('password_hash');
    vecinoToken = registro.body.token;

    const login = await request(app).post('/api/auth/login').send({ email, password: 'password-segura' });
    expect(login.status).toBe(200);
    vecinoToken = login.body.token;

    const perfil = await request(app).get('/api/auth/perfil').set('Authorization', `Bearer ${vecinoToken}`);
    expect(perfil.status).toBe(200);
    expect(perfil.body.usuario.email).toBe(email);
  });

  it('aplica autenticacion y autorizacion', async () => {
    const sinToken = await request(app).get('/api/usuarios');
    expect(sinToken.status).toBe(401);

    const vecino = await request(app).get('/api/usuarios').set('Authorization', `Bearer ${vecinoToken}`);
    expect(vecino.status).toBe(403);

    const loginAdmin = await request(app).post('/api/auth/login').send({ email: 'admin01@vigiar.io', password: 'password' });
    expect(loginAdmin.status).toBe(200);
    adminToken = loginAdmin.body.token;
  });

  it('lista usuarios sin filtros y con filtros booleanos', async () => {
    const todos = await request(app).get('/api/usuarios').set('Authorization', `Bearer ${adminToken}`);
    expect(todos.status).toBe(200);
    expect(todos.body.usuarios.length).toBeGreaterThanOrEqual(13);

    const activos = await request(app).get('/api/usuarios?activo=true').set('Authorization', `Bearer ${adminToken}`);
    expect(activos.status).toBe(200);
    expect(activos.body.usuarios.every((usuario) => usuario.activo === 1 || usuario.activo === true)).toBe(true);

    const invalidos = await request(app).get('/api/usuarios?activo=tal-vez').set('Authorization', `Bearer ${adminToken}`);
    expect(invalidos.status).toBe(422);
  });

  it('expone estadisticas agregadas solo para administracion', async () => {
    const estadisticas = await request(app).get('/api/estadisticas?rio=Amazonas')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(estadisticas.status).toBe(200);
    expect(estadisticas.body.estadisticas.resumen.length).toBeGreaterThan(0);
    expect(estadisticas.body.estadisticas).toHaveProperty('reportesPorEstado');

    const vecino = await request(app).get('/api/estadisticas').set('Authorization', `Bearer ${vecinoToken}`);
    expect(vecino.status).toBe(403);
  });

  it('acepta un PATCH parcial de sector y persiste solo el campo enviado', async () => {
    const antes = await request(app).get('/api/sectores').set('Authorization', `Bearer ${adminToken}`);
    expect(antes.status).toBe(200);
    const sector = antes.body.sectores[0];

    const actualizado = await request(app).patch(`/api/sectores/${sector.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ cota: Number(sector.cota) + 0.01 });
    expect(actualizado.status).toBe(200);
    expect(Number(actualizado.body.sector.cota)).toBeCloseTo(Number(sector.cota) + 0.01, 5);
    expect(actualizado.body.sector.nombre).toBe(sector.nombre);
  });
});
