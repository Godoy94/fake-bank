import { useState, type FormEvent } from 'react';
import { useAccount } from '../core/account-context';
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

const EMPTY = {
  recipientName: '',
  keyType: 'email',
  key: '',
  amount: '',
  description: '',
};

function keyPlaceholder(type: PixKeyType): string {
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

function keyInputMode(type: PixKeyType): 'numeric' | 'tel' | 'email' | 'text' {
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

function show(invalid: boolean, touched: boolean, submitted: boolean): boolean {
  return invalid && (touched || submitted);
}

export function PixPage() {
  const account = useAccount();
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [copyMessage, setCopyMessage] = useState('');

  const keyType = asPixKeyType(values.keyType);
  const nameInvalid = !values.recipientName.trim() || recipientError(values.recipientName);
  const keyInvalid = !values.key.trim() || pixKeyMismatch(keyType, values.key);
  const valueInvalid = !values.amount.trim() || amountProblem(values.amount, account.balance) !== null;
  const noteInvalid = descriptionTooLong(values.description);

  function touch(field: string) {
    setTouched((current) => ({ ...current, [field]: true }));
  }

  function update(field: keyof typeof EMPTY, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setSuccess(null);
    setSubmitted(true);
    if (nameInvalid || keyInvalid || valueInvalid || noteInvalid) return;

    const amount = parseBrl(values.amount);
    if (amount === null) return;

    const result = account.sendPix({
      recipientName: values.recipientName,
      amount,
      description: values.description,
    });
    if (!result.ok) return;

    setSuccess(
      `Pix de ${formatBrl(amount)} enviado para ${values.recipientName.trim()}. O saldo desta demonstração foi atualizado.`,
    );
    setValues(EMPTY);
    setTouched({});
    setSubmitted(false);
    queueMicrotask(() => document.getElementById('pix-sucesso')?.focus());
  }

  async function copyPixKey() {
    const copied = await copyText(account.holder.pixKey);
    setCopyMessage(
      copied ? 'Chave copiada.' : 'Não foi possível copiar automaticamente. Selecione a chave acima.',
    );
  }

  const nameMessage = !values.recipientName.trim()
    ? 'Informe o nome de quem recebe.'
    : 'Use entre 3 e 80 caracteres, sem símbolos incomuns.';
  const keyMessage = !values.key.trim()
    ? 'Informe a chave Pix.'
    : 'A chave não confere com o tipo selecionado.';

  return (
    <>
      <section className="page-intro" aria-labelledby="titulo-pagina">
        <p className="eyebrow mb-1">Transferência</p>
        <h1 id="titulo-pagina" className="page-title" tabIndex={-1}>
          Pix
        </h1>
        <p className="page-lead">
          Envie um Pix fictício ou consulte a chave de recebimento da demonstração.
        </p>
      </section>

      <div className="row g-4">
        <div className="col-lg-7">
          <section className="panel" aria-labelledby="enviar-pix">
            <h2 id="enviar-pix" className="h4">
              Enviar
            </h2>
            <p className="page-lead mb-3">A transferência só altera o saldo dentro deste navegador.</p>

            {success ? (
              <div id="pix-sucesso" className="alert alert-success" role="status" tabIndex={-1}>
                {success}
              </div>
            ) : null}

            <form className="money-form" noValidate onSubmit={submit} aria-labelledby="enviar-pix">
              <div className="mb-3">
                <label className="form-label" htmlFor="pix-nome">
                  Nome de quem recebe
                </label>
                <input
                  id="pix-nome"
                  className="form-control"
                  type="text"
                  value={values.recipientName}
                  autoComplete="off"
                  aria-invalid={show(nameInvalid, Boolean(touched.recipientName), submitted)}
                  aria-describedby={
                    show(nameInvalid, Boolean(touched.recipientName), submitted) ? 'pix-nome-erro' : undefined
                  }
                  onBlur={() => touch('recipientName')}
                  onChange={(event) => update('recipientName', event.target.value)}
                />
                {show(nameInvalid, Boolean(touched.recipientName), submitted) ? (
                  <p id="pix-nome-erro" className="invalid-feedback d-block" role="alert">
                    {nameMessage}
                  </p>
                ) : null}
              </div>

              <div className="row g-3">
                <div className="col-sm-4">
                  <label className="form-label" htmlFor="pix-tipo">
                    Tipo de chave
                  </label>
                  <select
                    id="pix-tipo"
                    className="form-select"
                    value={values.keyType}
                    onChange={(event) => update('keyType', event.target.value)}
                  >
                    <option value="email">E-mail</option>
                    <option value="cpf">CPF</option>
                    <option value="phone">Telefone</option>
                    <option value="random">Aleatória</option>
                  </select>
                </div>
                <div className="col-sm-8">
                  <label className="form-label" htmlFor="pix-chave">
                    Chave
                  </label>
                  <input
                    id="pix-chave"
                    className="form-control"
                    type="text"
                    value={values.key}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    placeholder={keyPlaceholder(keyType)}
                    inputMode={keyInputMode(keyType)}
                    aria-invalid={show(keyInvalid, Boolean(touched.key), submitted)}
                    aria-describedby={
                      show(keyInvalid, Boolean(touched.key), submitted) ? 'pix-chave-erro' : undefined
                    }
                    onBlur={() => touch('key')}
                    onChange={(event) => update('key', event.target.value)}
                  />
                  {show(keyInvalid, Boolean(touched.key), submitted) ? (
                    <p id="pix-chave-erro" className="invalid-feedback d-block" role="alert">
                      {keyMessage}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="mb-3 mt-3">
                <label className="form-label" htmlFor="pix-valor">
                  Valor
                </label>
                <input
                  id="pix-valor"
                  className="form-control"
                  type="text"
                  value={values.amount}
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="0,00"
                  aria-invalid={show(valueInvalid, Boolean(touched.amount), submitted)}
                  aria-describedby={
                    show(valueInvalid, Boolean(touched.amount), submitted)
                      ? 'pix-valor-dica pix-valor-erro'
                      : 'pix-valor-dica'
                  }
                  onBlur={() => touch('amount')}
                  onChange={(event) => update('amount', event.target.value)}
                />
                <p id="pix-valor-dica" className="form-text">
                  {account.balanceVisible ? (
                    <>Saldo disponível: {formatBrl(account.balance)}. </>
                  ) : (
                    'O saldo está oculto na tela inicial. '
                  )}
                  Exemplo: 150,00.
                </p>
                {show(valueInvalid, Boolean(touched.amount), submitted) ? (
                  <p id="pix-valor-erro" className="invalid-feedback d-block" role="alert">
                    {amountMessage(values.amount, account.balance)}
                  </p>
                ) : null}
              </div>

              <div className="mb-4">
                <label className="form-label" htmlFor="pix-descricao">
                  Descrição <span className="text-secondary">(opcional)</span>
                </label>
                <input
                  id="pix-descricao"
                  className="form-control"
                  type="text"
                  value={values.description}
                  maxLength={140}
                  autoComplete="off"
                  aria-invalid={show(noteInvalid, Boolean(touched.description), submitted)}
                  aria-describedby={
                    show(noteInvalid, Boolean(touched.description), submitted)
                      ? 'pix-descricao-erro'
                      : 'pix-descricao-dica'
                  }
                  onBlur={() => touch('description')}
                  onChange={(event) => update('description', event.target.value)}
                />
                <p id="pix-descricao-dica" className="form-text">
                  Até 140 caracteres.
                </p>
                {show(noteInvalid, Boolean(touched.description), submitted) ? (
                  <p id="pix-descricao-erro" className="invalid-feedback d-block" role="alert">
                    A descrição pode ter no máximo 140 caracteres.
                  </p>
                ) : null}
              </div>

              <button type="submit" className="btn btn-primary">
                Enviar Pix
              </button>
            </form>
          </section>
        </div>

        <div className="col-lg-5">
          <section className="panel h-100" aria-labelledby="receber-pix">
            <h2 id="receber-pix" className="h4">
              Receber
            </h2>
            <p className="page-lead">Compartilhe estes dados só dentro da demonstração.</p>
            <dl className="receive-list">
              <div>
                <dt>Titular</dt>
                <dd>
                  {account.holder.firstName} {account.holder.lastName}
                </dd>
              </div>
              <div>
                <dt>Instituição</dt>
                <dd>FakeBank</dd>
              </div>
              <div>
                <dt>Agência e conta</dt>
                <dd translate="no">
                  {account.holder.agency} / {account.holder.account}
                </dd>
              </div>
              <div className="is-stacked">
                <dt>Chave aleatória</dt>
                <dd id="chave-pix" className="pix-key" translate="no">
                  {account.holder.pixKey}
                </dd>
              </div>
            </dl>
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() => void copyPixKey()}
              aria-describedby="chave-pix"
            >
              Copiar chave
            </button>
            <p className="form-text mt-2" role="status" aria-live="polite">
              {copyMessage}
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
