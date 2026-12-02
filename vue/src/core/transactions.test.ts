import { describe, expect, it } from 'vitest';
import type { Transaction } from './models';
import { filterTransactions, summarizeMonth } from './transactions';

function item(partial: Partial<Transaction> & Pick<Transaction, 'id' | 'date'>): Transaction {
  return {
    description: partial.description ?? partial.id,
    counterpart: partial.counterpart ?? '',
    kind: partial.kind ?? 'pix',
    direction: partial.direction ?? 'debito',
    amount: partial.amount ?? 10,
    ...partial,
  };
}

describe('filterTransactions', () => {
  const now = new Date(2026, 10, 30, 12, 0, 0);
  const items: Transaction[] = [
    item({
      id: 'recent',
      date: new Date(2026, 10, 28, 12, 0, 0).toISOString(),
      description: 'Pix mercado',
      kind: 'pix',
      direction: 'debito',
      amount: 10,
    }),
    item({
      id: 'salary',
      date: new Date(2026, 9, 1, 12, 0, 0).toISOString(),
      description: 'Salário',
      counterpart: 'Folha',
      kind: 'deposito',
      direction: 'credito',
      amount: 100,
    }),
    item({
      id: 'edge',
      date: new Date(2026, 10, 24, 0, 0, 0).toISOString(),
      description: 'Limite',
      kind: 'compra',
      direction: 'debito',
      amount: 186.42,
    }),
    item({
      id: 'before',
      date: new Date(2026, 10, 23, 23, 0, 0).toISOString(),
      description: 'Antes',
      kind: 'compra',
      direction: 'debito',
      amount: 1,
    }),
  ];

  it('filtra por texto sem acento, por tipo, por valor e pelo limite do período', () => {
    expect(
      filterTransactions(items, { query: 'salario', kind: 'todos', period: 'todos' }, now).map(
        (entry) => entry.id,
      ),
    ).toEqual(['salary']);

    expect(
      filterTransactions(items, { query: '186,42', kind: 'todos', period: 'todos' }, now).map(
        (entry) => entry.id,
      ),
    ).toEqual(['edge']);

    expect(
      filterTransactions(items, { query: '', kind: 'pix', period: '7' }, now).map((entry) => entry.id),
    ).toEqual(['recent']);

    expect(filterTransactions(items, { query: '', kind: 'entradas', period: '30' }, now)).toEqual([]);

    expect(
      filterTransactions(items, { query: '', kind: 'entradas', period: '90' }, now).map(
        (entry) => entry.id,
      ),
    ).toEqual(['salary']);

    const week = filterTransactions(items, { query: '', kind: 'todos', period: '7' }, now).map(
      (entry) => entry.id,
    );
    expect(week).toContain('edge');
    expect(week).not.toContain('before');

    expect(
      filterTransactions(items, { query: '', kind: 'saidas', period: 'todos' }, now).map(
        (entry) => entry.id,
      ),
    ).not.toContain('salary');
  });
});

describe('summarizeMonth', () => {
  it('soma só créditos e débitos do mês corrente', () => {
    const now = new Date(2026, 0, 31, 12, 0, 0);
    const items: Transaction[] = [
      item({
        id: 'in',
        date: new Date(2026, 0, 10, 12, 0, 0).toISOString(),
        direction: 'credito',
        amount: 80,
      }),
      item({
        id: 'out',
        date: new Date(2026, 0, 11, 12, 0, 0).toISOString(),
        direction: 'debito',
        amount: 30.5,
      }),
      item({
        id: 'old',
        date: new Date(2025, 11, 31, 12, 0, 0).toISOString(),
        direction: 'credito',
        amount: 999,
      }),
    ];

    expect(summarizeMonth(items, now)).toEqual({ income: 80, expense: 30.5 });
  });
});
