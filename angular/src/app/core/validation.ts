import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { PixKeyType } from './models';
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

export const pixKeyGroupValidator: ValidatorFn = (control) => {
  const key = String(control.get('key')?.value ?? '').trim();
  if (!key) return null;
  const keyType = String(control.get('keyType')?.value ?? 'email');
  const type =
    keyType === 'cpf' || keyType === 'email' || keyType === 'phone' || keyType === 'random'
      ? keyType
      : 'email';
  return isPixKey(type, key) ? null : { pixKey: true };
};

export function brlAmountValidator(available: () => number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = String(control.value ?? '').trim();
    if (!raw) return null;
    const parsed = parseBrl(raw);
    if (parsed === null) return { brl: true };
    if (parsed < 0.01) return { min: true };
    if (parsed > roundMoney(available())) return { insufficient: true };
    return null;
  };
}

export function recipientValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '').trim();
  if (!value) return null;
  if (value.length < 3 || value.length > 80) return { recipient: true };
  if (!/^[\p{L}\d\s.&'-]+$/u.test(value)) return { recipient: true };
  return null;
}

export function boletoValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '').trim();
  if (!value) return null;
  return isBoletoLine(value) ? null : { boleto: true };
}

export function dueDateValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '').trim();
  if (!value) return null;
  return isDueDate(value) ? null : { dueDate: true };
}

export function showFieldError(
  control: AbstractControl,
  submitted: boolean,
  extraInvalid = false,
): boolean {
  return (control.invalid || extraInvalid) && (control.touched || submitted);
}
