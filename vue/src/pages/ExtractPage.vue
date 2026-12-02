<script setup lang="ts">
import { computed, ref } from 'vue';
import { useAccount } from '../account';
import TransactionList from '../components/TransactionList.vue';
import { formatBrl } from '../core/money';
import {
  KIND_FILTERS,
  PERIOD_FILTERS,
  asKindFilter,
  asPeriodFilter,
  type KindFilter,
  type PeriodFilter,
} from '../core/models';
import { balanceFrom, filterTransactions } from '../core/transactions';

const account = useAccount();
const query = ref('');
const kind = ref<KindFilter>('todos');
const period = ref<PeriodFilter>('todos');

const results = computed(() =>
  filterTransactions(account.transactions, {
    query: query.value,
    kind: kind.value,
    period: period.value,
  }),
);
const filteredNet = computed(() => balanceFrom(0, results.value));
const filtersDirty = computed(
  () => query.value.trim() !== '' || kind.value !== 'todos' || period.value !== 'todos',
);

function clearFilters() {
  query.value = '';
  kind.value = 'todos';
  period.value = 'todos';
}
</script>

<template>
  <section class="page-intro" aria-labelledby="titulo-pagina">
    <p class="eyebrow mb-1">Conta corrente</p>
    <h1 id="titulo-pagina" class="page-title" tabindex="-1">Extrato</h1>
    <p class="page-lead">Entradas e saídas da demonstração. Os filtros valem só para esta lista.</p>
  </section>

  <form class="panel filter-bar mb-4" role="search" aria-labelledby="filtros-titulo">
    <div class="d-flex justify-content-between align-items-center gap-3 mb-3">
      <h2 id="filtros-titulo" class="h5 mb-0">Filtros</h2>
      <button
        v-if="filtersDirty"
        type="button"
        class="btn btn-outline-secondary btn-sm"
        @click="clearFilters"
      >
        Limpar filtros
      </button>
    </div>

    <div class="row g-3">
      <div class="col-12 col-lg-6">
        <label class="form-label" for="busca">Buscar</label>
        <input
          id="busca"
          v-model="query"
          class="form-control"
          type="search"
          placeholder="Nome, tipo ou valor"
          autocomplete="off"
        />
      </div>
      <div class="col-12 col-sm-6 col-lg-3">
        <label class="form-label" for="tipo">Tipo</label>
        <select
          id="tipo"
          class="form-select"
          name="tipo"
          :value="kind"
          @change="kind = asKindFilter(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="option in KIND_FILTERS" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </div>
      <div class="col-12 col-sm-6 col-lg-3">
        <label class="form-label" for="periodo">Período</label>
        <select
          id="periodo"
          class="form-select"
          name="periodo"
          :value="period"
          @change="period = asPeriodFilter(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="option in PERIOD_FILTERS" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </div>
    </div>
  </form>

  <section class="panel" aria-labelledby="resultado-titulo">
    <div class="d-flex flex-wrap justify-content-between align-items-baseline gap-2 mb-2">
      <h2 id="resultado-titulo" class="h5 mb-0">Movimentações</h2>
      <p class="filter-summary mb-0" aria-live="polite">
        {{ results.length }} de {{ account.transactions.length }} movimentações. Soma do filtro:
        {{ formatBrl(filteredNet) }}
      </p>
    </div>
    <TransactionList
      :items="results"
      label="Movimentações filtradas"
      empty-message="Nenhuma movimentação encontrada para os filtros atuais."
    />
  </section>
</template>
