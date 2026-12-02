import { ACCOUNT_HOLDER, OPENING_BALANCE, buildSeed } from './mock-account';
import type { BillDraft, OperationResult, PixDraft, Transaction } from './models';
import { toCents } from './money';
import { balanceFrom, summarizeMonth } from './transactions';
import { formatDueDate, isBoletoLine, isDueDate } from './validation';

export class AccountStore {
  readonly holder = ACCOUNT_HOLDER;
  balanceVisible = true;

  private transactions: Transaction[] = buildSeed();
  private sequence = 100;
  private version = 0;
  private snapshot: { version: number } = { version: 0 };
  private readonly listeners = new Set<() => void>();

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): { version: number } => this.snapshot;

  get movements(): readonly Transaction[] {
    return this.transactions;
  }

  get balance(): number {
    return balanceFrom(OPENING_BALANCE, this.transactions);
  }

  get monthSummary(): { income: number; expense: number } {
    return summarizeMonth(this.transactions);
  }

  get recent(): readonly Transaction[] {
    return this.transactions.slice(0, 5);
  }

  toggleBalance(): void {
    this.balanceVisible = !this.balanceVisible;
    this.publish();
  }

  sendPix(input: PixDraft): OperationResult {
    const name = input.recipientName.trim();
    const amount = input.amount;
    const note = input.description.trim();
    if (!this.canDebit(name, amount)) return this.debitError(name, amount);

    const description = note ? `Pix enviado para ${name} — ${note}` : `Pix enviado para ${name}`;
    this.prepend({
      description,
      counterpart: name,
      kind: 'pix',
      direction: 'debito',
      amount,
    });
    return { ok: true };
  }

  payBill(input: BillDraft): OperationResult {
    const name = input.beneficiary.trim();
    const amount = input.amount;
    if (!this.canDebit(name, amount) || !isBoletoLine(input.line) || !isDueDate(input.dueDate)) {
      return this.debitError(name, amount);
    }

    this.prepend({
      description: `Pagamento de boleto — ${name} (venc. ${formatDueDate(input.dueDate)})`,
      counterpart: name,
      kind: 'pagamento',
      direction: 'debito',
      amount,
    });
    return { ok: true };
  }

  resetDemo(): void {
    this.transactions = buildSeed();
    this.balanceVisible = true;
    this.sequence = 100;
    this.publish();
  }

  private canDebit(name: string, amount: number): boolean {
    return (
      Boolean(name) &&
      Number.isFinite(amount) &&
      amount >= 0.01 &&
      toCents(amount) <= toCents(this.balance)
    );
  }

  private debitError(name: string, amount: number): OperationResult {
    if (
      name &&
      Number.isFinite(amount) &&
      amount >= 0.01 &&
      toCents(amount) > toCents(this.balance)
    ) {
      return { ok: false, reason: 'insufficient' };
    }
    return { ok: false, reason: 'invalid' };
  }

  private prepend(entry: Omit<Transaction, 'id' | 'date'>): void {
    this.sequence += 1;
    this.transactions = [
      {
        ...entry,
        id: `mov-${this.sequence}`,
        date: new Date().toISOString(),
      },
      ...this.transactions,
    ];
    this.publish();
  }

  private publish(): void {
    this.version += 1;
    this.snapshot = { version: this.version };
    for (const listener of this.listeners) listener();
  }
}
