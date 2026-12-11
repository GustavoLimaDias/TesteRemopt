import { describe, expect, it } from 'vitest';
import { formatDateTime } from './date';

describe('formatDateTime', () => {
  it('mostra data e hora no formato brasileiro e no fuso de Brasília', () => {
    expect(formatDateTime('2026-03-05T23:07:00.000Z')).toBe('05/03/2026, 20:07');
  });
});
