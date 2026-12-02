<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useAccount } from '../account';
import { formatBrl, parseBrl } from '../core/money';
import {
  amountMessage,
  amountProblem,
  boletoProblem,
  dueDateProblem,
  recipientError,
} from '../core/validation';

const account = useAccount();
const values = reactive({ line: '', beneficiary: '', amount: '', dueDate: '' });
const touched = reactive<Record<string, boolean>>({});
const submitted = ref(false);
const success = ref<string | null>(null);

const lineInvalid = computed(() => !values.line.trim() || boletoProblem(values.line));
const nameInvalid = computed(
  () => !values.beneficiary.trim() || recipientError(values.beneficiary),
);
const valueInvalid = computed(
  () => !values.amount.trim() || amountProblem(values.amount, account.balance) !== null,
);
const dueInvalid = computed(() => !values.dueDate.trim() || dueDateProblem(values.dueDate));

function show(invalid: boolean, field: string): boolean {
  return invalid && (Boolean(touched[field]) || submitted.value);
}

function submit() {
  success.value = null;
  submitted.value = true;
  if (lineInvalid.value || nameInvalid.value || valueInvalid.value || dueInvalid.value) return;

  const amount = parseBrl(values.amount);
  if (amount === null) return;

  const result = account.payBill({
    beneficiary: values.beneficiary,
    amount,
    line: values.line,
    dueDate: values.dueDate,
  });
  if (!result.ok) return;

  success.value = `Pagamento de ${formatBrl(amount)} para ${values.beneficiary.trim()} registrado nesta demonstração.`;
  values.line = '';
  values.beneficiary = '';
  values.amount = '';
  values.dueDate = '';
  for (const field of Object.keys(touched)) delete touched[field];
  submitted.value = false;
  queueMicrotask(() => document.getElementById('pagamento-sucesso')?.focus());
}
</script>

<template>
  <section class="page-intro" aria-labelledby="titulo-pagina">
    <p class="eyebrow mb-1">Boletos</p>
    <h1 id="titulo-pagina" class="page-title" tabindex="-1">Pagamentos</h1>
    <p class="page-lead">Pague um boleto fictício ou veja os dados para recebimento.</p>
  </section>

  <div class="row g-4">
    <div class="col-lg-7">
      <section class="panel" aria-labelledby="realizar-pagamento">
        <h2 id="realizar-pagamento" class="h4">Realizar pagamento</h2>
        <p class="page-lead mb-3">Nenhum boleto é enviado para compensação.</p>

        <div
          v-if="success"
          id="pagamento-sucesso"
          class="alert alert-success"
          role="status"
          tabindex="-1"
        >
          {{ success }}
        </div>

        <form class="money-form" novalidate aria-labelledby="realizar-pagamento" @submit.prevent="submit">
          <div class="mb-3">
            <label class="form-label" for="boleto-linha">Linha digitável</label>
            <input
              id="boleto-linha"
              v-model="values.line"
              class="form-control"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              spellcheck="false"
              placeholder="47 ou 48 números"
              :aria-invalid="show(lineInvalid, 'line')"
              :aria-describedby="show(lineInvalid, 'line') ? 'boleto-linha-erro' : 'boleto-linha-dica'"
              @blur="touched.line = true"
            />
            <p id="boleto-linha-dica" class="form-text">Pontos e espaços são ignorados.</p>
            <p
              v-if="show(lineInvalid, 'line')"
              id="boleto-linha-erro"
              class="invalid-feedback d-block"
              role="alert"
            >
              {{
                values.line.trim()
                  ? 'A linha digitável precisa ter 47 ou 48 números.'
                  : 'Informe a linha digitável.'
              }}
            </p>
          </div>

          <div class="mb-3">
            <label class="form-label" for="boleto-beneficiario">Beneficiário</label>
            <input
              id="boleto-beneficiario"
              v-model="values.beneficiary"
              class="form-control"
              type="text"
              autocomplete="off"
              :aria-invalid="show(nameInvalid, 'beneficiary')"
              :aria-describedby="show(nameInvalid, 'beneficiary') ? 'boleto-beneficiario-erro' : undefined"
              @blur="touched.beneficiary = true"
            />
            <p
              v-if="show(nameInvalid, 'beneficiary')"
              id="boleto-beneficiario-erro"
              class="invalid-feedback d-block"
              role="alert"
            >
              {{
                values.beneficiary.trim()
                  ? 'Use entre 3 e 80 caracteres, sem símbolos incomuns.'
                  : 'Informe o beneficiário.'
              }}
            </p>
          </div>

          <div class="row g-3 mb-4">
            <div class="col-sm-6">
              <label class="form-label" for="boleto-valor">Valor</label>
              <input
                id="boleto-valor"
                v-model="values.amount"
                class="form-control"
                type="text"
                inputmode="decimal"
                autocomplete="off"
                placeholder="0,00"
                :aria-invalid="show(valueInvalid, 'amount')"
                :aria-describedby="
                  show(valueInvalid, 'amount') ? 'boleto-valor-dica boleto-valor-erro' : 'boleto-valor-dica'
                "
                @blur="touched.amount = true"
              />
              <p id="boleto-valor-dica" class="form-text">
                <template v-if="account.balanceVisible">
                  Saldo disponível: {{ formatBrl(account.balance) }}.
                </template>
                <template v-else>O saldo está oculto na tela inicial.</template>
              </p>
              <p
                v-if="show(valueInvalid, 'amount')"
                id="boleto-valor-erro"
                class="invalid-feedback d-block"
                role="alert"
              >
                {{ amountMessage(values.amount, account.balance) }}
              </p>
            </div>
            <div class="col-sm-6">
              <label class="form-label" for="boleto-vencimento">Vencimento</label>
              <input
                id="boleto-vencimento"
                v-model="values.dueDate"
                class="form-control"
                type="date"
                autocomplete="off"
                :aria-invalid="show(dueInvalid, 'dueDate')"
                :aria-describedby="show(dueInvalid, 'dueDate') ? 'boleto-vencimento-erro' : undefined"
                @blur="touched.dueDate = true"
              />
              <p
                v-if="show(dueInvalid, 'dueDate')"
                id="boleto-vencimento-erro"
                class="invalid-feedback d-block"
                role="alert"
              >
                Informe um vencimento válido.
              </p>
            </div>
          </div>

          <button type="submit" class="btn btn-primary">Pagar boleto</button>
        </form>
      </section>
    </div>

    <div class="col-lg-5">
      <section class="panel h-100" aria-labelledby="receber-pagamento">
        <h2 id="receber-pagamento" class="h4">Receber pagamento</h2>
        <p class="page-lead">
          Em um banco de verdade, aqui estaria o boleto ou o QR Code. Estes dados são ilustrativos.
        </p>
        <dl class="receive-list">
          <div>
            <dt>Beneficiário</dt>
            <dd>{{ account.holder.firstName }} {{ account.holder.lastName }}</dd>
          </div>
          <div>
            <dt>Instituição</dt>
            <dd>FakeBank (000)</dd>
          </div>
          <div>
            <dt>Agência</dt>
            <dd translate="no">{{ account.holder.agency }}</dd>
          </div>
          <div>
            <dt>Conta</dt>
            <dd translate="no">{{ account.holder.account }}</dd>
          </div>
        </dl>
      </section>
    </div>
  </div>
</template>
