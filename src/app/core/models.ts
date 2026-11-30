export type TransactionKind = 'pix' | 'pagamento' | 'transferencia' | 'deposito' | 'compra';

export type Direction = 'credito' | 'debito';

export type PixKeyType = 'cpf' | 'email' | 'phone' | 'random';

export type KindFilter = 'todos' | 'entradas' | 'saidas' | TransactionKind;

export type PeriodFilter = '7' | '30' | '90' | 'todos';

export interface AccountHolder {
  firstName: string;
  lastName: string;
  agency: string;
  account: string;
  pixKey: string;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  counterpart: string;
  kind: TransactionKind;
  direction: Direction;
  amount: number;
}

export interface TransactionQuery {
  query: string;
  kind: KindFilter;
  period: PeriodFilter;
}

export interface PixDraft {
  recipientName: string;
  amount: number;
  description: string;
}

export interface BillDraft {
  beneficiary: string;
  amount: number;
  line: string;
  dueDate: string;
}

export type OperationResult = { ok: true } | { ok: false; reason: 'invalid' | 'insufficient' };

export const KIND_LABEL: Record<TransactionKind, string> = {
  pix: 'Pix',
  pagamento: 'Pagamento',
  transferencia: 'Transferência',
  deposito: 'Depósito',
  compra: 'Compra',
};

export const KIND_FILTERS: readonly { value: KindFilter; label: string }[] = [
  { value: 'todos', label: 'Todos os tipos' },
  { value: 'entradas', label: 'Entradas' },
  { value: 'saidas', label: 'Saídas' },
  { value: 'pix', label: 'Pix' },
  { value: 'pagamento', label: 'Pagamentos' },
  { value: 'transferencia', label: 'Transferências' },
  { value: 'compra', label: 'Compras' },
  { value: 'deposito', label: 'Depósitos' },
];

export const PERIOD_FILTERS: readonly { value: PeriodFilter; label: string }[] = [
  { value: 'todos', label: 'Todo o período' },
  { value: '7', label: 'Últimos 7 dias' },
  { value: '30', label: 'Últimos 30 dias' },
  { value: '90', label: 'Últimos 90 dias' },
];

export function asKindFilter(value: string): KindFilter {
  const match = KIND_FILTERS.find((option) => option.value === value);
  return match ? match.value : 'todos';
}

export function asPeriodFilter(value: string): PeriodFilter {
  const match = PERIOD_FILTERS.find((option) => option.value === value);
  return match ? match.value : 'todos';
}

export function asPixKeyType(value: string): PixKeyType {
  if (value === 'cpf' || value === 'email' || value === 'phone' || value === 'random') {
    return value;
  }
  return 'email';
}
