import { toCents, fromCents } from './money';
import { KIND_LABEL, KindFilter, PeriodFilter, Transaction, TransactionQuery } from './models';

export function balanceFrom(opening: number, items: readonly Transaction[]): number {
  const cents = items.reduce((total, item) => {
    const signed = item.direction === 'credito' ? toCents(item.amount) : -toCents(item.amount);
    return total + signed;
  }, toCents(opening));
  return fromCents(cents);
}

export function summarizeMonth(
  items: readonly Transaction[],
  now = new Date(),
): { income: number; expense: number } {
  const month = now.getMonth();
  const year = now.getFullYear();
  let income = 0;
  let expense = 0;

  for (const item of items) {
    const date = new Date(item.date);
    if (date.getMonth() !== month || date.getFullYear() !== year) continue;
    if (item.direction === 'credito') income += toCents(item.amount);
    else expense += toCents(item.amount);
  }

  return { income: fromCents(income), expense: fromCents(expense) };
}

function normalize(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function matchesKind(item: Transaction, kind: KindFilter): boolean {
  if (kind === 'todos') return true;
  if (kind === 'entradas') return item.direction === 'credito';
  if (kind === 'saidas') return item.direction === 'debito';
  return item.kind === kind;
}

function matchesPeriod(item: Transaction, period: PeriodFilter, now: Date): boolean {
  if (period === 'todos') return true;
  const days = Number(period);
  const cutoff = new Date(now);
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - (days - 1));
  return new Date(item.date) >= cutoff;
}

export function filterTransactions(
  items: readonly Transaction[],
  criteria: TransactionQuery,
  now = new Date(),
): Transaction[] {
  const query = normalize(criteria.query.trim());

  return items
    .filter((item) => {
      if (!matchesKind(item, criteria.kind) || !matchesPeriod(item, criteria.period, now)) {
        return false;
      }
      if (!query) return true;
      const amount = item.amount.toFixed(2);
      const blob = normalize(
        [
          item.description,
          item.counterpart,
          KIND_LABEL[item.kind],
          item.direction === 'credito' ? 'entrada credito' : 'saida debito',
          amount,
          amount.replace('.', ','),
        ].join(' '),
      );
      return blob.includes(query);
    })
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date));
}
