import type { PixKeyType } from './models';
import { parseBrl, roundMoney } from './money';

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function isValidCpf(value: string): boolean {
  const digits = onlyDigits(value);
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;

  const check = (length: number): number => {
    let total = 0;
    for (let index = 0; index < length; index += 1) {
      total += Number(digits[index]) * (length + 1 - index);
    }
    const remainder = (total * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };

  return check(9) === Number(digits[9]) && check(10) === Number(digits[10]);
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidPhone(value: string): boolean {
  let digits = onlyDigits(value);
  if (digits.startsWith('55') && digits.length > 11) digits = digits.slice(2);
  return /^[1-9]{2}(?:9\d{8}|\d{8})$/.test(digits);
}

export function isRandomPixKey(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.trim());
}

export function isPixKey(type: PixKeyType, value: string): boolean {
  switch (type) {
    case 'cpf':
      return isValidCpf(value);
    case 'email':
      return isEmail(value);
    case 'phone':
      return isValidPhone(value);
    case 'random':
      return isRandomPixKey(value);
  }
}

export function isBoletoLine(value: string): boolean {
  const digits = onlyDigits(value);
  if (digits.length !== 47 && digits.length !== 48) return false;
  return !/^(\d)\1+$/.test(digits);
}

export function isDueDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function formatDueDate(value: string): string {
  const [year, month, day] = value.split('-');
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

export function recipientError(value: string): boolean {
  const text = value.trim();
  if (!text) return false;
  if (text.length < 3 || text.length > 80) return true;
  return !/^[\p{L}\d\s.&'-]+$/u.test(text);
}

export function pixKeyMismatch(type: PixKeyType, value: string): boolean {
  const key = value.trim();
  if (!key) return false;
  return !isPixKey(type, key);
}

export type AmountProblem = 'brl' | 'min' | 'insufficient';

export function amountProblem(raw: string, available: number): AmountProblem | null {
  const text = raw.trim();
  if (!text) return null;
  const parsed = parseBrl(text);
  if (parsed === null) return 'brl';
  if (parsed < 0.01) return 'min';
  if (parsed > roundMoney(available)) return 'insufficient';
  return null;
}

export function boletoProblem(value: string): boolean {
  const text = value.trim();
  if (!text) return false;
  return !isBoletoLine(text);
}

export function dueDateProblem(value: string): boolean {
  const text = value.trim();
  if (!text) return false;
  return !isDueDate(text);
}

export function descriptionTooLong(value: string): boolean {
  return value.length > 140;
}

export function amountMessage(raw: string, available: number): string {
  if (!raw.trim()) return 'Informe o valor.';
  const problem = amountProblem(raw, available);
  if (problem === 'brl') return 'Use um valor como 150,00.';
  if (problem === 'min') return 'O valor mínimo é R$ 0,01.';
  if (problem === 'insufficient') return 'O valor é maior que o saldo disponível.';
  return 'Valor inválido.';
}
