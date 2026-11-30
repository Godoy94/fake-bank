import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountService } from '../../core/account.service';
import { TransactionList } from '../../shared/transaction-list';

@Component({
  selector: 'app-home',
  imports: [CurrencyPipe, RouterLink, TransactionList],
  templateUrl: './home.html',
})
export class Home {
  protected readonly account = inject(AccountService);
  protected readonly confirmingReset = signal(false);

  protected restore(): void {
    this.account.resetDemo();
    this.confirmingReset.set(false);
  }
}
