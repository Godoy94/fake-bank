import { computed, inject, reactive, ref, type InjectionKey } from 'vue';
import { ACCOUNT_HOLDER, OPENING_BALANCE, buildSeed } from './core/mock-account';
import type { BillDraft, OperationResult, PixDraft, Transaction } from './core/models';
import { toCents } from './core/money';
import { balanceFrom, summarizeMonth } from './core/transactions';
import { formatDueDate, isBoletoLine, isDueDate } from './core/validation';

export function createAccount() {
  const transactions = ref<Transaction[]>(buildSeed());
  const balanceVisible = ref(true);
  let sequence = 100;

  const balance = computed(() => balanceFrom(OPENING_BALANCE, transactions.value));
  const monthSummary = computed(() => summarizeMonth(transactions.value));
  const recent = computed(() => transactions.value.slice(0, 5));

  function canDebit(name: string, amount: number): boolean {
    return (
      Boolean(name) &&
      Number.isFinite(amount) &&
      amount >= 0.01 &&
      toCents(amount) <= toCents(balance.value)
    );
  }

  function debitError(name: string, amount: number): OperationResult {
    if (
      name &&
      Number.isFinite(amount) &&
      amount >= 0.01 &&
      toCents(amount) > toCents(balance.value)
    ) {
      return { ok: false, reason: 'insufficient' };
    }
    return { ok: false, reason: 'invalid' };
  }

  function prepend(entry: Omit<Transaction, 'id' | 'date'>): void {
    sequence += 1;
    transactions.value = [
      {
        ...entry,
        id: `mov-${sequence}`,
        date: new Date().toISOString(),
      },
      ...transactions.value,
    ];
  }

  function sendPix(input: PixDraft): OperationResult {
    const name = input.recipientName.trim();
    const amount = input.amount;
    const note = input.description.trim();
    if (!canDebit(name, amount)) return debitError(name, amount);

    const description = note ? `Pix enviado para ${name} — ${note}` : `Pix enviado para ${name}`;
    prepend({
      description,
      counterpart: name,
      kind: 'pix',
      direction: 'debito',
      amount,
    });
    return { ok: true };
  }

  function payBill(input: BillDraft): OperationResult {
    const name = input.beneficiary.trim();
    const amount = input.amount;
    if (!canDebit(name, amount) || !isBoletoLine(input.line) || !isDueDate(input.dueDate)) {
      return debitError(name, amount);
    }

    prepend({
      description: `Pagamento de boleto — ${name} (venc. ${formatDueDate(input.dueDate)})`,
      counterpart: name,
      kind: 'pagamento',
      direction: 'debito',
      amount,
    });
    return { ok: true };
  }

  function resetDemo(): void {
    transactions.value = buildSeed();
    balanceVisible.value = true;
    sequence = 100;
  }

  function toggleBalance(): void {
    balanceVisible.value = !balanceVisible.value;
  }

  return reactive({
    holder: ACCOUNT_HOLDER,
    transactions,
    balanceVisible,
    balance,
    monthSummary,
    recent,
    sendPix,
    payBill,
    resetDemo,
    toggleBalance,
  });
}

export type DemoAccount = ReturnType<typeof createAccount>;

export const accountKey: InjectionKey<DemoAccount> = Symbol('fake-bank-account');

export function useAccount(): DemoAccount {
  const account = inject(accountKey);
  if (!account) throw new Error('Conta de demonstração indisponível.');
  return account;
}
