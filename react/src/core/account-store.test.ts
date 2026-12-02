import { describe, expect, it } from 'vitest';
import { AccountStore } from './account-store';

const VALID_LINE = `${'1234567890'.repeat(4)}1234567`;

describe('AccountStore', () => {
  it('começa no saldo e no extrato da demonstração', () => {
    const store = new AccountStore();
    expect(store.balance).toBe(13224.33);
    expect(store.movements).toHaveLength(14);
    expect(store.movements[0]?.date >= store.movements[1]?.date).toBe(true);
    expect(store.recent).toHaveLength(5);
    expect(store.balanceVisible).toBe(true);
  });

  it('registra um Pix e reduz o saldo', () => {
    const store = new AccountStore();
    const result = store.sendPix({
      recipientName: 'Ana Souza',
      amount: 25.5,
      description: 'Almoço',
    });

    expect(result).toEqual({ ok: true });
    expect(store.balance).toBe(13198.83);
    expect(store.movements[0]?.description).toContain('Ana Souza');
    expect(store.movements[0]?.description).toContain('Almoço');
    expect(store.movements[0]?.kind).toBe('pix');
    expect(store.movements[0]?.id).toBe('mov-101');
  });

  it('recusa valor acima do saldo, nome vazio e centavo abaixo do mínimo', () => {
    const store = new AccountStore();
    expect(store.sendPix({ recipientName: 'Ana Souza', amount: 999999, description: '' })).toEqual({
      ok: false,
      reason: 'insufficient',
    });
    expect(store.sendPix({ recipientName: ' ', amount: 10, description: '' })).toEqual({
      ok: false,
      reason: 'invalid',
    });
    expect(store.sendPix({ recipientName: 'Ana', amount: 0, description: '' })).toEqual({
      ok: false,
      reason: 'invalid',
    });
    expect(store.sendPix({ recipientName: 'Ana', amount: Number.NaN, description: '' })).toEqual({
      ok: false,
      reason: 'invalid',
    });
    expect(store.balance).toBe(13224.33);
    expect(store.movements).toHaveLength(14);
  });

  it('registra um boleto, recusa linha ou vencimento inválido e restaura o cenário', () => {
    const store = new AccountStore();
    expect(
      store.payBill({
        beneficiary: 'Energia elétrica',
        amount: 10,
        line: '123',
        dueDate: '2026-12-15',
      }),
    ).toEqual({ ok: false, reason: 'invalid' });
    expect(
      store.payBill({
        beneficiary: 'Energia elétrica',
        amount: 10,
        line: VALID_LINE,
        dueDate: '2026-02-31',
      }),
    ).toEqual({ ok: false, reason: 'invalid' });
    expect(store.movements).toHaveLength(14);

    const result = store.payBill({
      beneficiary: 'Energia elétrica',
      amount: 10,
      line: VALID_LINE,
      dueDate: '2026-12-15',
    });

    expect(result).toEqual({ ok: true });
    expect(store.balance).toBe(13214.33);
    expect(store.movements[0]?.description).toContain('venc. 15/12/2026');
    expect(store.movements[0]?.kind).toBe('pagamento');

    store.toggleBalance();
    store.resetDemo();
    expect(store.balance).toBe(13224.33);
    expect(store.balanceVisible).toBe(true);
    expect(store.movements.some((item) => item.description.includes('venc.'))).toBe(false);
    expect(store.movements).toHaveLength(14);
  });
});
