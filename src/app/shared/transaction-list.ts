import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { KIND_LABEL, Transaction } from '../core/models';

@Component({
  selector: 'app-transaction-list',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './transaction-list.html',
})
export class TransactionList {
  readonly items = input.required<readonly Transaction[]>();
  readonly masked = input(false);
  readonly emptyMessage = input('Nenhuma movimentação.');
  readonly label = input('Movimentações');
  protected readonly labels = KIND_LABEL;
}
