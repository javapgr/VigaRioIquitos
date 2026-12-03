import { describe, expect, it } from 'vitest';
import request from 'supertest';

process.env.JWT_SECRET = 'test-secret-with-more-than-16-chars';
process.env.DB_NAME = 'vigia_rio';
const { app } = await import('../src/app.js');

describe('API base', () => {
  it('responde al health check', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ estado: 'ok' });
  });

  it('usa el formato de error para rutas inexistentes', async () => {
    const response = await request(app).get('/api/no-existe');
    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: true, codigo: 'RUTA_NO_ENCONTRADA', mensaje: expect.any(String), detalles: [] });
  });

  it('rechaza el registro con datos invalidos', async () => {
    const response = await request(app).post('/api/auth/registro').send({ email: 'invalido' });
    expect(response.status).toBe(422);
    expect(response.body).toMatchObject({ error: true, codigo: 'VALIDACION' });
  });

  it('protege el listado de usuarios y sectores sin autenticacion', async () => {
    const [usuarios, sectores] = await Promise.all([
      request(app).get('/api/usuarios'),
      request(app).get('/api/sectores')
    ]);
    expect(usuarios.status).toBe(401);
    expect(sectores.status).toBe(401);
  });
});
