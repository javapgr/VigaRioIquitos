import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pool } from '../src/config/database.js';
import { changeReportStatus, createReport } from '../src/repositories/reports.repository.js';

vi.mock('../src/config/database.js', () => ({
  pool: { getConnection: vi.fn(), execute: vi.fn() }
}));

describe('lectura del reporte dentro de la transacción', () => {
  const connection = {
    beginTransaction: vi.fn(),
    execute: vi.fn(),
    commit: vi.fn(),
    rollback: vi.fn(),
    release: vi.fn()
  };

  beforeEach(() => {
    vi.resetAllMocks();
    pool.getConnection.mockResolvedValue(connection);
  });

  it('revierte la creación si falla la lectura del reporte insertado', async () => {
    const readError = new Error('falló la lectura');
    connection.execute.mockResolvedValueOnce([{ insertId: 42 }]).mockRejectedValueOnce(readError);

    await expect(createReport({ usuarioId: 1, sectorId: 2, tipo: 'inundacion', descripcion: 'Reporte' }))
      .rejects.toBe(readError);
    expect(connection.execute).toHaveBeenNthCalledWith(2, expect.stringMatching(/^SELECT .* FROM reportes/), [42]);
    expect(pool.execute).not.toHaveBeenCalled();
    expect(connection.commit).not.toHaveBeenCalled();
    expect(connection.rollback).toHaveBeenCalledOnce();
    expect(connection.release).toHaveBeenCalledOnce();
  });

  it('revierte el cambio de estado y la atención si falla la lectura final', async () => {
    const readError = new Error('falló la lectura');
    connection.execute
      .mockResolvedValueOnce([[{ id: 42, estado: 'pendiente' }]])
      .mockResolvedValueOnce([{ affectedRows: 1 }])
      .mockResolvedValueOnce([{ insertId: 17 }])
      .mockRejectedValueOnce(readError);

    await expect(changeReportStatus({ reportId: 42, actorId: 3, estado: 'en_atencion' }))
      .rejects.toBe(readError);
    expect(connection.execute).toHaveBeenNthCalledWith(4, expect.stringMatching(/^SELECT .* FROM reportes/), [42]);
    expect(pool.execute).not.toHaveBeenCalled();
    expect(connection.commit).not.toHaveBeenCalled();
    expect(connection.rollback).toHaveBeenCalledOnce();
    expect(connection.release).toHaveBeenCalledOnce();
  });
});
