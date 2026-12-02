<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useAccount } from '../account';
import TransactionList from '../components/TransactionList.vue';
import { formatBrl } from '../core/money';

const account = useAccount();
const confirmingReset = ref(false);

function restore() {
  account.resetDemo();
  confirmingReset.value = false;
}
</script>

<template>
  <section class="page-intro" aria-labelledby="titulo-pagina">
    <p class="eyebrow mb-1">Conta corrente</p>
    <h1 id="titulo-pagina" class="page-title" tabindex="-1">Olá, {{ account.holder.firstName }}</h1>
    <p class="page-lead">Resumo da conta de demonstração. Nada aqui é uma operação bancária real.</p>
  </section>

  <div class="row g-3 mb-4">
    <div class="col-12 col-lg-6">
      <article class="balance-panel h-100" aria-labelledby="saldo-titulo">
        <div class="d-flex justify-content-between align-items-start gap-3">
          <h2 id="saldo-titulo" class="h6 text-uppercase balance-label mb-0">Saldo disponível</h2>
          <button
            type="button"
            class="btn btn-sm balance-toggle"
            :aria-pressed="account.balanceVisible"
            aria-controls="saldo-valor"
            @click="account.toggleBalance()"
          >
            {{ account.balanceVisible ? 'Ocultar saldo' : 'Mostrar saldo' }}
          </button>
        </div>
        <p id="saldo-valor" class="balance-value">
          <template v-if="account.balanceVisible">{{ formatBrl(account.balance) }}</template>
          <template v-else>
            <span aria-hidden="true">R$ ••••••</span>
            <span class="visually-hidden">Saldo oculto</span>
          </template>
        </p>
        <p class="account-meta mb-0">
          Agência <span translate="no">{{ account.holder.agency }}</span> · Conta
          <span translate="no">{{ account.holder.account }}</span>
        </p>
      </article>
    </div>

    <div class="col-6 col-lg-3">
      <article class="panel summary-panel h-100" aria-labelledby="entradas-titulo">
        <h2 id="entradas-titulo" class="summary-label">Entradas no mês</h2>
        <p class="summary-value credit mb-0">
          <template v-if="account.balanceVisible">{{ formatBrl(account.monthSummary.income) }}</template>
          <template v-else>
            <span aria-hidden="true">••••</span>
            <span class="visually-hidden">Valor oculto</span>
          </template>
        </p>
      </article>
    </div>

    <div class="col-6 col-lg-3">
      <article class="panel summary-panel h-100" aria-labelledby="saidas-titulo">
        <h2 id="saidas-titulo" class="summary-label">Saídas no mês</h2>
        <p class="summary-value debit mb-0">
          <template v-if="account.balanceVisible">{{ formatBrl(account.monthSummary.expense) }}</template>
          <template v-else>
            <span aria-hidden="true">••••</span>
            <span class="visually-hidden">Valor oculto</span>
          </template>
        </p>
      </article>
    </div>
  </div>

  <section class="mb-4" aria-labelledby="atalhos-titulo">
    <h2 id="atalhos-titulo" class="h5 mb-3">Atalhos</h2>
    <div class="row g-3">
      <div class="col-12 col-md-4">
        <RouterLink class="action-card" to="/pix">
          <span class="action-kicker">Pix</span>
          <span class="action-title">Enviar transferência</span>
          <span class="action-text">Informe a chave, o valor e uma descrição.</span>
        </RouterLink>
      </div>
      <div class="col-12 col-md-4">
        <RouterLink class="action-card" to="/pagamentos">
          <span class="action-kicker">Pagamentos</span>
          <span class="action-title">Pagar boleto</span>
          <span class="action-text">Use uma linha digitável de demonstração.</span>
        </RouterLink>
      </div>
      <div class="col-12 col-md-4">
        <RouterLink class="action-card" to="/extrato">
          <span class="action-kicker">Extrato</span>
          <span class="action-title">Filtrar movimentações</span>
          <span class="action-text">Busque por texto, tipo ou período.</span>
        </RouterLink>
      </div>
    </div>
  </section>

  <section class="panel" aria-labelledby="recentes-titulo">
    <div class="d-flex justify-content-between align-items-baseline gap-3 mb-2">
      <h2 id="recentes-titulo" class="h5 mb-0">Últimas movimentações</h2>
      <RouterLink to="/extrato">Ver extrato</RouterLink>
    </div>
    <TransactionList
      :items="account.recent"
      :masked="!account.balanceVisible"
      label="Últimas movimentações"
      empty-message="Nenhuma movimentação recente."
    />
  </section>

  <div class="mt-4">
    <button
      v-if="!confirmingReset"
      type="button"
      class="btn btn-outline-secondary"
      @click="confirmingReset = true"
    >
      Restaurar dados de demonstração
    </button>
    <div v-else class="panel" role="group" aria-labelledby="restaurar-titulo">
      <p id="restaurar-titulo" class="mb-3">
        Restaurar o saldo e o extrato iniciais? Transferências e pagamentos desta sessão serão
        apagados.
      </p>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="btn btn-primary" @click="restore">Confirmar restauração</button>
        <button type="button" class="btn btn-outline-secondary" @click="confirmingReset = false">
          Cancelar
        </button>
      </div>
    </div>
  </div>
</template>
