import { describe, expect, it } from 'vitest';

process.env.JWT_SECRET = 'test-secret-with-more-than-16-chars';
process.env.DB_NAME = 'vigia_rio';

const { colorFor } = await import('../src/services/alert-engine.service.js');

describe('umbrales del motor de alertas', () => {
  it.each([
    [0, 'roja'],
    [-0.5, 'naranja'],
    [-1, 'amarilla'],
    [-1.01, null]
  ])('clasifica diferencia %s como %s', (difference, expected) => {
    expect(colorFor(difference)).toBe(expected);
  });
});
