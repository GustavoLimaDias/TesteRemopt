import { describe, expect, it } from 'vitest';
import { centsToInput, formatCents, parseReaisToCents } from './money';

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

describe('parseReaisToCents', () => {
  it.each([
    ['12,34', 1234],
    ['0,10', 10],
    ['5', 500],
    ['5,5', 550],
    ['1.234,56', 123456],
    [' 19,99 ', 1999],
    // Com ponto flutuante, 4,35 * 100 dá 434,99999999999994
    ['4,35', 435],
  ])('converte "%s" em %i centavos', (text, expected) => {
    expect(parseReaisToCents(text)).toBe(expected);
  });

  it.each(['', 'abc', '12,345', '-5', '1,2,3', '12.34', '1.23,00'])('recusa "%s"', (text) => {
    expect(parseReaisToCents(text)).toBeNull();
  });
});

describe('centsToInput', () => {
  it.each([
    [1234, '12,34'],
    [5, '0,05'],
    [123456, '1234,56'],
  ])('mostra %i centavos como "%s" no formulário', (cents, expected) => {
    expect(centsToInput(cents)).toBe(expected);
  });
});
