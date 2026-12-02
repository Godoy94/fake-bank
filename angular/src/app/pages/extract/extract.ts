import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AccountService } from '../../core/account.service';
import { KIND_FILTERS, PERIOD_FILTERS, asKindFilter, asPeriodFilter } from '../../core/models';
import { balanceFrom, filterTransactions } from '../../core/transactions';
import { TransactionList } from '../../shared/transaction-list';

@Component({
  selector: 'app-extract',
  imports: [CurrencyPipe, FormsModule, TransactionList],
  templateUrl: './extract.html',
})
export class Extract {
  protected readonly account = inject(AccountService);
  protected readonly kindFilters = KIND_FILTERS;
  protected readonly periodFilters = PERIOD_FILTERS;

  protected readonly query = signal('');
  protected readonly kind = signal(asKindFilter('todos'));
  protected readonly period = signal(asPeriodFilter('todos'));

  protected readonly results = computed(() =>
    filterTransactions(this.account.movements(), {
      query: this.query(),
      kind: this.kind(),
      period: this.period(),
    }),
  );

  protected readonly filteredNet = computed(() => balanceFrom(0, this.results()));
  protected readonly filtersDirty = computed(
    () => this.query().trim() !== '' || this.kind() !== 'todos' || this.period() !== 'todos',
  );

  protected inputValue(event: Event): string {
    const target = event.target;
    return target instanceof HTMLInputElement || target instanceof HTMLSelectElement
      ? target.value
      : '';
  }

  protected setKind(value: string): void {
    this.kind.set(asKindFilter(value));
  }

  protected setPeriod(value: string): void {
    this.period.set(asPeriodFilter(value));
  }

  protected clearFilters(): void {
    this.query.set('');
    this.kind.set('todos');
    this.period.set('todos');
  }
}
