import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AccountService } from '../../core/account.service';
import { copyText } from '../../core/clipboard';
import { formatBrl, parseBrl } from '../../core/money';
import { asPixKeyType } from '../../core/models';
import {
  brlAmountValidator,
  pixKeyGroupValidator,
  recipientValidator,
  showFieldError,
} from '../../core/validation';

@Component({
  selector: 'app-pix',
  imports: [ReactiveFormsModule, CurrencyPipe],
  templateUrl: './pix.html',
})
export class Pix {
  protected readonly account = inject(AccountService);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly submitted = signal(false);
  protected readonly success = signal<string | null>(null);
  protected readonly copyMessage = signal('');

  readonly form = this.formBuilder.nonNullable.group(
    {
      recipientName: ['', [Validators.required, recipientValidator]],
      keyType: ['email', Validators.required],
      key: ['', Validators.required],
      amount: ['', [Validators.required, brlAmountValidator(() => this.account.balance())]],
      description: ['', Validators.maxLength(140)],
    },
    { validators: pixKeyGroupValidator },
  );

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

    const result = this.account.sendPix({
      recipientName: raw.recipientName,
      amount,
      description: raw.description,
    });

    if (!result.ok) {
      if (result.reason === 'insufficient') {
        this.form.controls.amount.setErrors({ insufficient: true });
      }
      return;
    }

    this.success.set(
      `Pix de ${formatBrl(amount)} enviado para ${raw.recipientName.trim()}. O saldo desta demonstração foi atualizado.`,
    );
    this.form.reset({
      recipientName: '',
      keyType: 'email',
      key: '',
      amount: '',
      description: '',
    });
    this.submitted.set(false);
    this.focusStatus('pix-sucesso');
  }

  protected copyPixKey(): void {
    void copyText(this.account.holder.pixKey).then((copied) => {
      this.copyMessage.set(
        copied
          ? 'Chave copiada.'
          : 'Não foi possível copiar automaticamente. Selecione a chave acima.',
      );
    });
  }

  protected nameInvalid(): boolean {
    return showFieldError(this.form.controls.recipientName, this.submitted());
  }

  protected keyInvalid(): boolean {
    return showFieldError(this.form.controls.key, this.submitted(), this.form.hasError('pixKey'));
  }

  protected amountInvalid(): boolean {
    return showFieldError(this.form.controls.amount, this.submitted());
  }

  protected descriptionInvalid(): boolean {
    return showFieldError(this.form.controls.description, this.submitted());
  }

  protected nameMessage(): string {
    if (this.form.controls.recipientName.hasError('required')) {
      return 'Informe o nome de quem recebe.';
    }
    return 'Use entre 3 e 80 caracteres, sem símbolos incomuns.';
  }

  protected keyMessage(): string {
    if (this.form.controls.key.hasError('required')) return 'Informe a chave Pix.';
    return 'A chave não confere com o tipo selecionado.';
  }

  protected amountMessage(): string {
    const errors = this.form.controls.amount.errors;
    if (errors?.['required']) return 'Informe o valor.';
    if (errors?.['brl']) return 'Use um valor como 150,00.';
    if (errors?.['min']) return 'O valor mínimo é R$ 0,01.';
    if (errors?.['insufficient']) return 'O valor é maior que o saldo disponível.';
    return 'Valor inválido.';
  }

  protected keyPlaceholder(): string {
    switch (asPixKeyType(this.form.controls.keyType.value)) {
      case 'cpf':
        return '000.000.000-00';
      case 'phone':
        return '(11) 98888-7777';
      case 'random':
        return '00000000-0000-0000-0000-000000000000';
      case 'email':
        return 'nome@email.com';
    }
  }

  protected keyInputMode(): string {
    switch (asPixKeyType(this.form.controls.keyType.value)) {
      case 'cpf':
        return 'numeric';
      case 'phone':
        return 'tel';
      case 'email':
        return 'email';
      case 'random':
        return 'text';
    }
  }

  private focusStatus(id: string): void {
    queueMicrotask(() => {
      const status = document.getElementById(id);
      if (status instanceof HTMLElement) status.focus();
    });
  }
}
