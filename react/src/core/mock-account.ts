import { AccountHolder, Transaction } from './models';

/**
 * O nome do titular reproduz o mock original do repositório.
 * Agência, conta, chave e lançamentos são fictícios.
 */
export const ACCOUNT_HOLDER: AccountHolder = {
  firstName: 'Gustavo',
  lastName: 'Godoy',
  agency: '0001',
  account: '12345-6',
  pixKey: '7c9e8a14-6b2f-4d0e-9a33-1f5b8c2d6e70',
};

/** Saldo anterior às movimentações de demonstração. */
export const OPENING_BALANCE = 8000;

function daysBefore(base: Date, days: number): string {
  const date = new Date(base.getTime());
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

export function buildSeed(now = new Date()): Transaction[] {
  const at = (days: number) => daysBefore(now, days);
  const rows: Transaction[] = [
    {
      id: 'mov-1',
      date: at(1),
      description: 'Pix recebido de Maria Oliveira',
      counterpart: 'Maria Oliveira',
      kind: 'pix',
      direction: 'credito',
      amount: 350,
    },
    {
      id: 'mov-2',
      date: at(2),
      description: 'Compra no supermercado',
      counterpart: 'Supermercado',
      kind: 'compra',
      direction: 'debito',
      amount: 186.42,
    },
    {
      id: 'mov-3',
      date: at(3),
      description: 'Pagamento da conta de energia',
      counterpart: 'Energia elétrica',
      kind: 'pagamento',
      direction: 'debito',
      amount: 214.9,
    },
    {
      id: 'mov-4',
      date: at(5),
      description: 'Pix enviado para João Lima',
      counterpart: 'João Lima',
      kind: 'pix',
      direction: 'debito',
      amount: 80,
    },
    {
      id: 'mov-5',
      date: at(8),
      description: 'Transferência recebida',
      counterpart: 'Conta demonstração',
      kind: 'transferencia',
      direction: 'credito',
      amount: 1200,
    },
    {
      id: 'mov-6',
      date: at(10),
      description: 'Compra na farmácia',
      counterpart: 'Farmácia',
      kind: 'compra',
      direction: 'debito',
      amount: 64.3,
    },
    {
      id: 'mov-7',
      date: at(14),
      description: 'Pix enviado — aluguel',
      counterpart: 'Imobiliária Horizonte',
      kind: 'pix',
      direction: 'debito',
      amount: 1800,
    },
    {
      id: 'mov-8',
      date: at(18),
      description: 'Salário',
      counterpart: 'Folha de pagamento',
      kind: 'deposito',
      direction: 'credito',
      amount: 6500,
    },
    {
      id: 'mov-9',
      date: at(21),
      description: 'Pagamento da internet',
      counterpart: 'Internet residencial',
      kind: 'pagamento',
      direction: 'debito',
      amount: 119.9,
    },
    {
      id: 'mov-10',
      date: at(25),
      description: 'Pix recebido de Ana Costa',
      counterpart: 'Ana Costa',
      kind: 'pix',
      direction: 'credito',
      amount: 250,
    },
    {
      id: 'mov-11',
      date: at(40),
      description: 'Compra de combustível',
      counterpart: 'Posto',
      kind: 'compra',
      direction: 'debito',
      amount: 220,
    },
    {
      id: 'mov-12',
      date: at(48),
      description: 'Pix enviado para Pedro Alves',
      counterpart: 'Pedro Alves',
      kind: 'pix',
      direction: 'debito',
      amount: 500,
    },
    {
      id: 'mov-13',
      date: at(63),
      description: 'Depósito em conta',
      counterpart: 'Depósito',
      kind: 'deposito',
      direction: 'credito',
      amount: 1000,
    },
    {
      id: 'mov-14',
      date: at(80),
      description: 'Pagamento da fatura do cartão',
      counterpart: 'Cartão de crédito',
      kind: 'pagamento',
      direction: 'debito',
      amount: 890.15,
    },
  ];

  return rows.sort((a, b) => b.date.localeCompare(a.date));
}
