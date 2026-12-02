import { Injectable, computed, signal } from '@angular/core';
import { ACCOUNT_HOLDER, OPENING_BALANCE, buildSeed } from './mock-account';
import { BillDraft, OperationResult, PixDraft, Transaction } from './models';
import { balanceFrom, summarizeMonth } from './transactions';
import { toCents } from './money';
import { formatDueDate, isBoletoLine, isDueDate } from './validation';

@Injectable({ providedIn: 'root' })
export class AccountService {
  readonly holder = ACCOUNT_HOLDER;
  readonly balanceVisible = signal(true);

  private readonly transactions = signal<Transaction[]>(buildSeed());
  private sequence = 100;

  readonly movements = this.transactions.asReadonly();
  readonly balance = computed(() => balanceFrom(OPENING_BALANCE, this.transactions()));
  readonly monthSummary = computed(() => summarizeMonth(this.transactions()));
  readonly recent = computed(() => this.transactions().slice(0, 5));

  toggleBalance(): void {
    this.balanceVisible.update((visible) => !visible);
  }

  sendPix(input: PixDraft): OperationResult {
    const name = input.recipientName.trim();
    const amount = input.amount;
    const note = input.description.trim();
    if (!this.canDebit(name, amount)) {
      return this.debitError(name, amount);
    }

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
    this.transactions.set(buildSeed());
    this.balanceVisible.set(true);
    this.sequence = 100;
  }

  private canDebit(name: string, amount: number): boolean {
    return (
      Boolean(name) &&
      Number.isFinite(amount) &&
      amount >= 0.01 &&
      toCents(amount) <= toCents(this.balance())
    );
  }

  private debitError(name: string, amount: number): OperationResult {
    if (
      name &&
      Number.isFinite(amount) &&
      amount >= 0.01 &&
      toCents(amount) > toCents(this.balance())
    ) {
      return { ok: false, reason: 'insufficient' };
    }
    return { ok: false, reason: 'invalid' };
  }

  private prepend(entry: Omit<Transaction, 'id' | 'date'>): void {
    this.sequence += 1;
    this.transactions.update((items) => [
      {
        ...entry,
        id: `mov-${this.sequence}`,
        date: new Date().toISOString(),
      },
      ...items,
    ]);
  }
}
