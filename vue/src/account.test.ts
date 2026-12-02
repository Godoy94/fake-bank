import { describe, expect, it } from 'vitest';
import { createAccount } from './account';

const VALID_LINE = `${'1234567890'.repeat(4)}1234567`;

describe('createAccount', () => {
  it('começa no saldo e no extrato da demonstração', () => {
    const account = createAccount();
    expect(account.balance).toBe(13224.33);
    expect(account.transactions).toHaveLength(14);
    expect(account.transactions[0]?.date >= account.transactions[1]?.date).toBe(true);
    expect(account.recent).toHaveLength(5);
    expect(account.balanceVisible).toBe(true);
  });

  it('registra um Pix e reduz o saldo', () => {
    const account = createAccount();
    const result = account.sendPix({
      recipientName: 'Ana Souza',
      amount: 25.5,
      description: 'Almoço',
    });

    expect(result).toEqual({ ok: true });
    expect(account.balance).toBe(13198.83);
    expect(account.transactions[0]?.description).toContain('Ana Souza');
    expect(account.transactions[0]?.description).toContain('Almoço');
    expect(account.transactions[0]?.kind).toBe('pix');
    expect(account.transactions[0]?.id).toBe('mov-101');
  });

  it('recusa valor acima do saldo, nome vazio e centavo abaixo do mínimo', () => {
    const account = createAccount();
    expect(
      account.sendPix({ recipientName: 'Ana Souza', amount: 999999, description: '' }),
    ).toEqual({
      ok: false,
      reason: 'insufficient',
    });
    expect(account.sendPix({ recipientName: ' ', amount: 10, description: '' })).toEqual({
      ok: false,
      reason: 'invalid',
    });
    expect(account.sendPix({ recipientName: 'Ana', amount: 0, description: '' })).toEqual({
      ok: false,
      reason: 'invalid',
    });
    expect(account.sendPix({ recipientName: 'Ana', amount: Number.NaN, description: '' })).toEqual({
      ok: false,
      reason: 'invalid',
    });
    expect(account.balance).toBe(13224.33);
    expect(account.transactions).toHaveLength(14);
  });

  it('registra um boleto, recusa linha ou vencimento inválido e restaura o cenário', () => {
    const account = createAccount();
    expect(
      account.payBill({
        beneficiary: 'Energia elétrica',
        amount: 10,
        line: '123',
        dueDate: '2026-12-15',
      }),
    ).toEqual({ ok: false, reason: 'invalid' });
    expect(
      account.payBill({
        beneficiary: 'Energia elétrica',
        amount: 10,
        line: VALID_LINE,
        dueDate: '2026-02-31',
      }),
    ).toEqual({ ok: false, reason: 'invalid' });
    expect(account.transactions).toHaveLength(14);

    const result = account.payBill({
      beneficiary: 'Energia elétrica',
      amount: 10,
      line: VALID_LINE,
      dueDate: '2026-12-15',
    });

    expect(result).toEqual({ ok: true });
    expect(account.balance).toBe(13214.33);
    expect(account.transactions[0]?.description).toContain('venc. 15/12/2026');
    expect(account.transactions[0]?.kind).toBe('pagamento');

    account.toggleBalance();
    account.resetDemo();
    expect(account.balance).toBe(13224.33);
    expect(account.balanceVisible).toBe(true);
    expect(account.transactions.some((item) => item.description.includes('venc.'))).toBe(false);
    expect(account.transactions).toHaveLength(14);
  });
});
