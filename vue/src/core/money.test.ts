import { describe, expect, it } from 'vitest';
import { balanceFrom } from './transactions';
import { formatBrl, parseBrl, roundMoney } from './money';
import type { Transaction } from './models';

describe('parseBrl', () => {
  it('lê valores com vírgula, ponto e os dois separadores', () => {
    expect(parseBrl('10,50')).toBe(10.5);
    expect(parseBrl('1.234,56')).toBe(1234.56);
    expect(parseBrl('1.500,50')).toBe(1500.5);
    expect(parseBrl('1234.56')).toBe(1234.56);
    expect(parseBrl('1,234.56')).toBe(1234.56);
    expect(parseBrl('1500')).toBe(1500);
    expect(parseBrl('  0,01 ')).toBe(0.01);
  });

  it('rejeita vazio, negativo, moeda escrita e milhar só com ponto', () => {
    expect(parseBrl('')).toBeNull();
    expect(parseBrl('   ')).toBeNull();
    expect(parseBrl('abc')).toBeNull();
    expect(parseBrl('-10')).toBeNull();
    expect(parseBrl('10,505')).toBeNull();
    expect(parseBrl('R$ 10,00')).toBeNull();
    expect(parseBrl('1.500')).toBeNull();
  });
});

describe('formatBrl', () => {
  it('formata com o símbolo e o agrupamento brasileiro', () => {
    expect(formatBrl(roundMoney(13224.33)).replace(/\s/g, ' ')).toBe('R$ 13.224,33');
  });
});

describe('balanceFrom', () => {
  it('soma crédito e débito em centavos, sem erro de ponto flutuante', () => {
    const items: Transaction[] = [
      {
        id: 'in',
        date: '2026-01-01T12:00:00.000Z',
        description: 'entrada',
        counterpart: 'a',
        kind: 'deposito',
        direction: 'credito',
        amount: 0.1,
      },
      {
        id: 'out',
        date: '2026-01-02T12:00:00.000Z',
        description: 'saida',
        counterpart: 'b',
        kind: 'compra',
        direction: 'debito',
        amount: 0.2,
      },
    ];
    expect(balanceFrom(10, items)).toBe(9.9);
  });
});
