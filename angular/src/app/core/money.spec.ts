import { describe, expect, it } from 'vitest';
import { formatBrl, parseBrl, roundMoney } from './money';

describe('parseBrl', () => {
  it('reads Brazilian and plain decimal amounts', () => {
    expect(parseBrl('10,50')).toBe(10.5);
    expect(parseBrl('1.234,56')).toBe(1234.56);
    expect(parseBrl('1234.56')).toBe(1234.56);
    expect(parseBrl('1,234.56')).toBe(1234.56);
    expect(parseBrl('1500')).toBe(1500);
    expect(parseBrl('  0,01 ')).toBe(0.01);
  });

  it('rejects empty, negative and ambiguous values', () => {
    expect(parseBrl('')).toBeNull();
    expect(parseBrl('abc')).toBeNull();
    expect(parseBrl('-10')).toBeNull();
    expect(parseBrl('10,505')).toBeNull();
    expect(parseBrl('R$ 10,00')).toBeNull();
  });
});

describe('formatBrl', () => {
  it('formats with the real symbol and Brazilian grouping', () => {
    expect(formatBrl(roundMoney(13224.33)).replace(/\s/g, ' ')).toBe('R$ 13.224,33');
  });
});
