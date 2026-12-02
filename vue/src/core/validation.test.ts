import { describe, expect, it } from 'vitest';
import {
  amountProblem,
  boletoProblem,
  descriptionTooLong,
  dueDateProblem,
  isBoletoLine,
  isEmail,
  isPixKey,
  isValidCpf,
  isValidPhone,
  pixKeyMismatch,
  recipientError,
} from './validation';

const LINE_47 = `${'1234567890'.repeat(4)}1234567`;
const LINE_48 = `${'1234567890'.repeat(4)}12345678`;

describe('chaves Pix', () => {
  it('confere os dígitos do CPF', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('111.111.111-11')).toBe(false);
    expect(isValidCpf('529.982.247-26')).toBe(false);
    expect(isValidCpf('123')).toBe(false);
  });

  it('confere e-mail, telefone e chave aleatória', () => {
    expect(isEmail('ana.souza@example.com')).toBe(true);
    expect(isEmail('ana.souza')).toBe(false);
    expect(isEmail('ana souza@example.com')).toBe(false);
    expect(isValidPhone('(11) 98888-7777')).toBe(true);
    expect(isValidPhone('+55 11 98888-7777')).toBe(true);
    expect(isValidPhone('(11) 3333-4444')).toBe(true);
    expect(isValidPhone('123')).toBe(false);
    expect(isValidPhone('(00) 98888-7777')).toBe(false);
    expect(isPixKey('random', '7c9e8a14-6b2f-4d0e-9a33-1f5b8c2d6e70')).toBe(true);
    expect(isPixKey('random', 'chave-invalida')).toBe(false);
    expect(isPixKey('email', '529.982.247-25')).toBe(false);
    expect(pixKeyMismatch('cpf', 'ana.souza@example.com')).toBe(true);
    expect(pixKeyMismatch('cpf', '529.982.247-25')).toBe(false);
    expect(pixKeyMismatch('email', '')).toBe(false);
  });
});

describe('boleto, vencimento, valor e destinatário', () => {
  it('aceita 47 ou 48 números e ignora pontuação', () => {
    expect(LINE_47).toHaveLength(47);
    expect(LINE_48).toHaveLength(48);
    expect(isBoletoLine(LINE_47)).toBe(true);
    expect(isBoletoLine(`12345.67890 12345.67890 12345.67890 12345.67890 1234567`)).toBe(true);
    expect(isBoletoLine(LINE_48)).toBe(true);
    expect(isBoletoLine('123')).toBe(false);
    expect(isBoletoLine('0'.repeat(47))).toBe(false);
    expect(isBoletoLine('1'.repeat(46))).toBe(false);
    expect(boletoProblem('')).toBe(false);
    expect(boletoProblem('123')).toBe(true);
  });

  it('rejeita data inexistente e valor fora do saldo', () => {
    expect(dueDateProblem('')).toBe(false);
    expect(dueDateProblem('2026-12-15')).toBe(false);
    expect(dueDateProblem('2026-02-31')).toBe(true);
    expect(dueDateProblem('15/12/2026')).toBe(true);
    expect(dueDateProblem('2026-13-01')).toBe(true);

    expect(amountProblem('', 100)).toBeNull();
    expect(amountProblem('10,50', 100)).toBeNull();
    expect(amountProblem('100,00', 100)).toBeNull();
    expect(amountProblem('100,01', 100)).toBe('insufficient');
    expect(amountProblem('0,00', 100)).toBe('min');
    expect(amountProblem('0,009', 100)).toBe('brl');
    expect(amountProblem('abc', 100)).toBe('brl');
  });

  it('limita o nome e o tamanho da descrição', () => {
    expect(recipientError('Ana Souza')).toBe(false);
    expect(recipientError("D'Ávila & Filhos")).toBe(false);
    expect(recipientError('A@')).toBe(true);
    expect(recipientError('Al')).toBe(true);
    expect(recipientError('')).toBe(false);
    expect(recipientError('a'.repeat(81))).toBe(true);
    expect(descriptionTooLong('a'.repeat(140))).toBe(false);
    expect(descriptionTooLong('a'.repeat(141))).toBe(true);
  });
});
