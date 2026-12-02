import { describe, expect, it } from 'vitest';
import { AccountService } from './account.service';

const VALID_LINE = `${'1234567890'.repeat(4)}1234567`;

describe('AccountService', () => {
  it('starts from the scripted demo balance', () => {
    const service = new AccountService();
    expect(service.balance()).toBe(13224.33);
    expect(service.movements()).toHaveLength(14);
    expect(service.movements()[0]?.date >= service.movements()[1]?.date).toBe(true);
  });

  it('registers a Pix transfer and reduces the balance', () => {
    const service = new AccountService();
    const result = service.sendPix({
      recipientName: 'Ana Souza',
      amount: 25.5,
      description: 'Almoço',
    });

    expect(result).toEqual({ ok: true });
    expect(service.balance()).toBe(13198.83);
    expect(service.movements()[0]?.description).toContain('Ana Souza');
    expect(service.movements()[0]?.description).toContain('Almoço');
    expect(service.movements()[0]?.kind).toBe('pix');
  });

  it('rejects a transfer above the balance and an empty recipient', () => {
    const service = new AccountService();
    expect(
      service.sendPix({ recipientName: 'Ana Souza', amount: 999999, description: '' }),
    ).toEqual({
      ok: false,
      reason: 'insufficient',
    });
    expect(service.sendPix({ recipientName: ' ', amount: 10, description: '' })).toEqual({
      ok: false,
      reason: 'invalid',
    });
    expect(service.balance()).toBe(13224.33);
    expect(service.movements()).toHaveLength(14);
  });

  it('registers a boleto and can restore the original statement', () => {
    const service = new AccountService();
    const result = service.payBill({
      beneficiary: 'Energia elétrica',
      amount: 10,
      line: VALID_LINE,
      dueDate: '2026-12-15',
    });

    expect(result).toEqual({ ok: true });
    expect(service.balance()).toBe(13214.33);
    expect(service.movements()[0]?.description).toContain('venc. 15/12/2026');

    service.resetDemo();
    expect(service.balance()).toBe(13224.33);
    expect(service.movements().some((item) => item.description.includes('venc.'))).toBe(false);
  });
});
