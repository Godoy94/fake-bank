import { describe, expect, it } from 'vitest';
import { Transaction } from './models';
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
  ];

  it('filters by text ignoring accents, by type and by period', () => {
    expect(
      filterTransactions(items, { query: 'salario', kind: 'todos', period: 'todos' }, now).map(
        (entry) => entry.id,
      ),
    ).toEqual(['salary']);

    expect(
      filterTransactions(items, { query: '', kind: 'pix', period: '7' }, now).map(
        (entry) => entry.id,
      ),
    ).toEqual(['recent']);

    expect(filterTransactions(items, { query: '', kind: 'entradas', period: '30' }, now)).toEqual(
      [],
    );

    expect(
      filterTransactions(items, { query: '', kind: 'entradas', period: '90' }, now).map(
        (entry) => entry.id,
      ),
    ).toEqual(['salary']);
  });
});

describe('summarizeMonth', () => {
  it('sums only credits and debits from the current month', () => {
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
