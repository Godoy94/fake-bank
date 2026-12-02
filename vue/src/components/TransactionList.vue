<script setup lang="ts">
import { formatDate } from '../core/format';
import { formatBrl } from '../core/money';
import { KIND_LABEL, type Transaction } from '../core/models';

withDefaults(
  defineProps<{
    items: readonly Transaction[];
    masked?: boolean;
    emptyMessage?: string;
    label?: string;
  }>(),
  {
    masked: false,
    emptyMessage: 'Nenhuma movimentação.',
    label: 'Movimentações',
  },
);
</script>

<template>
  <ul class="list-unstyled tx-list mb-0" :aria-label="label">
    <li v-if="items.length === 0" class="tx-empty">{{ emptyMessage }}</li>
    <li v-for="item in items" v-else :key="item.id" class="tx">
      <div>
        <p class="tx-title mb-1">{{ item.description }}</p>
        <p class="tx-meta mb-0">
          <time :datetime="item.date">{{ formatDate(item.date) }}</time>
          <span aria-hidden="true"> · </span>
          <span>{{ KIND_LABEL[item.kind] }}</span>
          <span aria-hidden="true"> · </span>
          <span>{{ item.direction === 'credito' ? 'Entrada' : 'Saída' }}</span>
        </p>
      </div>
      <p
        class="tx-amount mb-0"
        :class="item.direction === 'credito' ? 'credit' : 'debit'"
      >
        <template v-if="masked">
          <span aria-hidden="true">••••</span>
          <span class="visually-hidden">Valor oculto</span>
        </template>
        <template v-else>
          <span class="visually-hidden">{{ item.direction === 'credito' ? 'Entrada de' : 'Saída de' }}</span>
          {{ item.direction === 'credito' ? '+' : '−' }} {{ formatBrl(item.amount) }}
        </template>
      </p>
    </li>
  </ul>
</template>
