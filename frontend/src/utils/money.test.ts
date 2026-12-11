import { describe, expect, it } from 'vitest';
import { formatCents } from './money';

// O Intl usa espaço não separável entre "R$" e o número.
const normalizeSpaces = (text: string) => text.replace(/ /g, ' ');

describe('formatCents', () => {
  it.each([
    [10, 'R$ 0,10'],
    [30, 'R$ 0,30'],
    [2890, 'R$ 28,90'],
    [123456, 'R$ 1.234,56'],
  ])('formata %i centavos como %s', (cents, expected) => {
    expect(normalizeSpaces(formatCents(cents))).toBe(expected);
  });
});
