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
});
