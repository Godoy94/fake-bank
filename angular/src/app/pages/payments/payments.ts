import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AccountService } from '../../core/account.service';
import { formatBrl, parseBrl } from '../../core/money';
import {
  boletoValidator,
  brlAmountValidator,
  dueDateValidator,
  recipientValidator,
  showFieldError,
} from '../../core/validation';

@Component({
  selector: 'app-payments',
  imports: [ReactiveFormsModule, CurrencyPipe],
  templateUrl: './payments.html',
})
export class Payments {
  protected readonly account = inject(AccountService);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly submitted = signal(false);
  protected readonly success = signal<string | null>(null);

  readonly form = this.formBuilder.nonNullable.group({
    line: ['', [Validators.required, boletoValidator]],
    beneficiary: ['', [Validators.required, recipientValidator]],
    amount: ['', [Validators.required, brlAmountValidator(() => this.account.balance())]],
    dueDate: ['', [Validators.required, dueDateValidator]],
  });

  protected submit(): void {
    this.success.set(null);
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const amount = parseBrl(raw.amount);
    if (amount === null) return;

    const result = this.account.payBill({
      beneficiary: raw.beneficiary,
      amount,
      line: raw.line,
      dueDate: raw.dueDate,
    });

    if (!result.ok) {
      if (result.reason === 'insufficient') {
        this.form.controls.amount.setErrors({ insufficient: true });
      }
      return;
    }

    this.success.set(
      `Pagamento de ${formatBrl(amount)} para ${raw.beneficiary.trim()} registrado nesta demonstração.`,
    );
    this.form.reset({ line: '', beneficiary: '', amount: '', dueDate: '' });
    this.submitted.set(false);
    queueMicrotask(() => document.getElementById('pagamento-sucesso')?.focus());
  }

  protected lineInvalid(): boolean {
    return showFieldError(this.form.controls.line, this.submitted());
  }

  protected beneficiaryInvalid(): boolean {
    return showFieldError(this.form.controls.beneficiary, this.submitted());
  }

  protected amountInvalid(): boolean {
    return showFieldError(this.form.controls.amount, this.submitted());
  }

  protected dueInvalid(): boolean {
    return showFieldError(this.form.controls.dueDate, this.submitted());
  }

  protected lineMessage(): string {
    if (this.form.controls.line.hasError('required')) return 'Informe a linha digitável.';
    return 'A linha digitável precisa ter 47 ou 48 números.';
  }

  protected beneficiaryMessage(): string {
    if (this.form.controls.beneficiary.hasError('required')) return 'Informe o beneficiário.';
    return 'Use entre 3 e 80 caracteres, sem símbolos incomuns.';
  }

  protected amountMessage(): string {
    const errors = this.form.controls.amount.errors;
    if (errors?.['required']) return 'Informe o valor.';
    if (errors?.['brl']) return 'Use um valor como 150,00.';
    if (errors?.['min']) return 'O valor mínimo é R$ 0,01.';
    if (errors?.['insufficient']) return 'O valor é maior que o saldo disponível.';
    return 'Valor inválido.';
  }
}
