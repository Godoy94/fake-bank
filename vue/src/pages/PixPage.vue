<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useAccount } from '../account';
import { copyText } from '../core/clipboard';
import { formatBrl, parseBrl } from '../core/money';
import { asPixKeyType, type PixKeyType } from '../core/models';
import {
  amountMessage,
  amountProblem,
  descriptionTooLong,
  pixKeyMismatch,
  recipientError,
} from '../core/validation';

const account = useAccount();
const values = reactive({
  recipientName: '',
  keyType: 'email',
  key: '',
  amount: '',
  description: '',
});
const touched = reactive<Record<string, boolean>>({});
const submitted = ref(false);
const success = ref<string | null>(null);
const copyMessage = ref('');

const keyType = computed(() => asPixKeyType(values.keyType));
const nameInvalid = computed(
  () => !values.recipientName.trim() || recipientError(values.recipientName),
);
const keyInvalid = computed(() => !values.key.trim() || pixKeyMismatch(keyType.value, values.key));
const valueInvalid = computed(
  () => !values.amount.trim() || amountProblem(values.amount, account.balance) !== null,
);
const noteInvalid = computed(() => descriptionTooLong(values.description));

function show(invalid: boolean, field: string): boolean {
  return invalid && (Boolean(touched[field]) || submitted.value);
}

function placeholder(type: PixKeyType): string {
  switch (type) {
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

function inputMode(type: PixKeyType): 'numeric' | 'tel' | 'email' | 'text' {
  switch (type) {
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

function submit() {
  success.value = null;
  submitted.value = true;
  if (nameInvalid.value || keyInvalid.value || valueInvalid.value || noteInvalid.value) return;

  const amount = parseBrl(values.amount);
  if (amount === null) return;

  const result = account.sendPix({
    recipientName: values.recipientName,
    amount,
    description: values.description,
  });
  if (!result.ok) return;

  success.value = `Pix de ${formatBrl(amount)} enviado para ${values.recipientName.trim()}. O saldo desta demonstração foi atualizado.`;
  values.recipientName = '';
  values.keyType = 'email';
  values.key = '';
  values.amount = '';
  values.description = '';
  for (const field of Object.keys(touched)) delete touched[field];
  submitted.value = false;
  queueMicrotask(() => document.getElementById('pix-sucesso')?.focus());
}

async function copyPixKey() {
  const copied = await copyText(account.holder.pixKey);
  copyMessage.value = copied
    ? 'Chave copiada.'
    : 'Não foi possível copiar automaticamente. Selecione a chave acima.';
}
</script>

<template>
  <section class="page-intro" aria-labelledby="titulo-pagina">
    <p class="eyebrow mb-1">Transferência</p>
    <h1 id="titulo-pagina" class="page-title" tabindex="-1">Pix</h1>
    <p class="page-lead">Envie um Pix fictício ou consulte a chave de recebimento da demonstração.</p>
  </section>

  <div class="row g-4">
    <div class="col-lg-7">
      <section class="panel" aria-labelledby="enviar-pix">
        <h2 id="enviar-pix" class="h4">Enviar</h2>
        <p class="page-lead mb-3">A transferência só altera o saldo dentro deste navegador.</p>

        <div v-if="success" id="pix-sucesso" class="alert alert-success" role="status" tabindex="-1">
          {{ success }}
        </div>

        <form class="money-form" novalidate aria-labelledby="enviar-pix" @submit.prevent="submit">
          <div class="mb-3">
            <label class="form-label" for="pix-nome">Nome de quem recebe</label>
            <input
              id="pix-nome"
              v-model="values.recipientName"
              class="form-control"
              type="text"
              autocomplete="off"
              :aria-invalid="show(nameInvalid, 'recipientName')"
              :aria-describedby="show(nameInvalid, 'recipientName') ? 'pix-nome-erro' : undefined"
              @blur="touched.recipientName = true"
            />
            <p
              v-if="show(nameInvalid, 'recipientName')"
              id="pix-nome-erro"
              class="invalid-feedback d-block"
              role="alert"
            >
              {{
                values.recipientName.trim()
                  ? 'Use entre 3 e 80 caracteres, sem símbolos incomuns.'
                  : 'Informe o nome de quem recebe.'
              }}
            </p>
          </div>

          <div class="row g-3">
            <div class="col-sm-4">
              <label class="form-label" for="pix-tipo">Tipo de chave</label>
              <select id="pix-tipo" v-model="values.keyType" class="form-select">
                <option value="email">E-mail</option>
                <option value="cpf">CPF</option>
                <option value="phone">Telefone</option>
                <option value="random">Aleatória</option>
              </select>
            </div>
            <div class="col-sm-8">
              <label class="form-label" for="pix-chave">Chave</label>
              <input
                id="pix-chave"
                v-model="values.key"
                class="form-control"
                type="text"
                autocomplete="off"
                autocapitalize="off"
                spellcheck="false"
                :placeholder="placeholder(keyType)"
                :inputmode="inputMode(keyType)"
                :aria-invalid="show(keyInvalid, 'key')"
                :aria-describedby="show(keyInvalid, 'key') ? 'pix-chave-erro' : undefined"
                @blur="touched.key = true"
              />
              <p
                v-if="show(keyInvalid, 'key')"
                id="pix-chave-erro"
                class="invalid-feedback d-block"
                role="alert"
              >
                {{ values.key.trim() ? 'A chave não confere com o tipo selecionado.' : 'Informe a chave Pix.' }}
              </p>
            </div>
          </div>

          <div class="mb-3 mt-3">
            <label class="form-label" for="pix-valor">Valor</label>
            <input
              id="pix-valor"
              v-model="values.amount"
              class="form-control"
              type="text"
              inputmode="decimal"
              autocomplete="off"
              placeholder="0,00"
              :aria-invalid="show(valueInvalid, 'amount')"
              :aria-describedby="show(valueInvalid, 'amount') ? 'pix-valor-dica pix-valor-erro' : 'pix-valor-dica'"
              @blur="touched.amount = true"
            />
            <p id="pix-valor-dica" class="form-text">
              <template v-if="account.balanceVisible">
                Saldo disponível: {{ formatBrl(account.balance) }}.
              </template>
              <template v-else>O saldo está oculto na tela inicial.</template>
              Exemplo: 150,00.
            </p>
            <p
              v-if="show(valueInvalid, 'amount')"
              id="pix-valor-erro"
              class="invalid-feedback d-block"
              role="alert"
            >
              {{ amountMessage(values.amount, account.balance) }}
            </p>
          </div>

          <div class="mb-4">
            <label class="form-label" for="pix-descricao">
              Descrição <span class="text-secondary">(opcional)</span>
            </label>
            <input
              id="pix-descricao"
              v-model="values.description"
              class="form-control"
              type="text"
              maxlength="140"
              autocomplete="off"
              :aria-invalid="show(noteInvalid, 'description')"
              :aria-describedby="show(noteInvalid, 'description') ? 'pix-descricao-erro' : 'pix-descricao-dica'"
              @blur="touched.description = true"
            />
            <p id="pix-descricao-dica" class="form-text">Até 140 caracteres.</p>
            <p
              v-if="show(noteInvalid, 'description')"
              id="pix-descricao-erro"
              class="invalid-feedback d-block"
              role="alert"
            >
              A descrição pode ter no máximo 140 caracteres.
            </p>
          </div>

          <button type="submit" class="btn btn-primary">Enviar Pix</button>
        </form>
      </section>
    </div>

    <div class="col-lg-5">
      <section class="panel h-100" aria-labelledby="receber-pix">
        <h2 id="receber-pix" class="h4">Receber</h2>
        <p class="page-lead">Compartilhe estes dados só dentro da demonstração.</p>
        <dl class="receive-list">
          <div>
            <dt>Titular</dt>
            <dd>{{ account.holder.firstName }} {{ account.holder.lastName }}</dd>
          </div>
          <div>
            <dt>Instituição</dt>
            <dd>FakeBank</dd>
          </div>
          <div>
            <dt>Agência e conta</dt>
            <dd translate="no">{{ account.holder.agency }} / {{ account.holder.account }}</dd>
          </div>
          <div class="is-stacked">
            <dt>Chave aleatória</dt>
            <dd id="chave-pix" class="pix-key" translate="no">{{ account.holder.pixKey }}</dd>
          </div>
        </dl>
        <button
          type="button"
          class="btn btn-outline-primary"
          aria-describedby="chave-pix"
          @click="copyPixKey"
        >
          Copiar chave
        </button>
        <p class="form-text mt-2" role="status" aria-live="polite">{{ copyMessage }}</p>
      </section>
    </div>
  </div>
</template>
