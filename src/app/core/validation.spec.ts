import { FormControl, FormGroup } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import {
  boletoValidator,
  brlAmountValidator,
  isEmail,
  isPixKey,
  isValidCpf,
  isValidPhone,
  pixKeyGroupValidator,
  recipientValidator,
} from './validation';

describe('document validators', () => {
  it('checks CPF digits', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('111.111.111-11')).toBe(false);
    expect(isValidCpf('123')).toBe(false);
  });

  it('checks e-mail, phone and random Pix keys', () => {
    expect(isEmail('ana.souza@example.com')).toBe(true);
    expect(isEmail('ana.souza')).toBe(false);
    expect(isValidPhone('(11) 98888-7777')).toBe(true);
    expect(isValidPhone('+55 11 98888-7777')).toBe(true);
    expect(isValidPhone('123')).toBe(false);
    expect(isPixKey('random', '7c9e8a14-6b2f-4d0e-9a33-1f5b8c2d6e70')).toBe(true);
    expect(isPixKey('random', 'chave-invalida')).toBe(false);
  });

  it('rejects a Pix key that does not match the selected type', () => {
    const group = new FormGroup({
      keyType: new FormControl('email'),
      key: new FormControl('ana.souza'),
    });
    expect(pixKeyGroupValidator(group)).toEqual({ pixKey: true });
    group.controls.key.setValue('ana.souza@example.com');
    expect(pixKeyGroupValidator(group)).toBeNull();
  });

  it('limits the amount to the available balance', () => {
    const validate = brlAmountValidator(() => 100);
    expect(validate(new FormControl(''))).toBeNull();
    expect(validate(new FormControl('10,50'))).toBeNull();
    expect(validate(new FormControl('100,00'))).toBeNull();
    expect(validate(new FormControl('100,01'))).toEqual({ insufficient: true });
    expect(validate(new FormControl('0,00'))).toEqual({ min: true });
    expect(validate(new FormControl('abc'))).toEqual({ brl: true });
  });

  it('validates recipient, boleto length and due date', () => {
    expect(recipientValidator(new FormControl('Ana Souza'))).toBeNull();
    expect(recipientValidator(new FormControl('A@'))).toEqual({ recipient: true });
    const line = `${'1234567890'.repeat(4)}1234567`;
    expect(line).toHaveLength(47);
    expect(boletoValidator(new FormControl(line))).toBeNull();
    expect(boletoValidator(new FormControl('123'))).toEqual({ boleto: true });
    expect(boletoValidator(new FormControl('0'.repeat(47)))).toEqual({ boleto: true });
  });
});
