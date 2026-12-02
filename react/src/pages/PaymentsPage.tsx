import { useState, type FormEvent } from 'react';
import { useAccount } from '../core/account-context';
import { formatBrl, parseBrl } from '../core/money';
import {
  amountMessage,
  amountProblem,
  boletoProblem,
  dueDateProblem,
  recipientError,
} from '../core/validation';

const EMPTY = { line: '', beneficiary: '', amount: '', dueDate: '' };

function show(invalid: boolean, touched: boolean, submitted: boolean): boolean {
  return invalid && (touched || submitted);
}

export function PaymentsPage() {
  const account = useAccount();
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const lineInvalid = !values.line.trim() || boletoProblem(values.line);
  const nameInvalid = !values.beneficiary.trim() || recipientError(values.beneficiary);
  const valueInvalid = !values.amount.trim() || amountProblem(values.amount, account.balance) !== null;
  const dueInvalid = !values.dueDate.trim() || dueDateProblem(values.dueDate);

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
    if (lineInvalid || nameInvalid || valueInvalid || dueInvalid) return;

    const amount = parseBrl(values.amount);
    if (amount === null) return;

    const result = account.payBill({
      beneficiary: values.beneficiary,
      amount,
      line: values.line,
      dueDate: values.dueDate,
    });
    if (!result.ok) return;

    setSuccess(
      `Pagamento de ${formatBrl(amount)} para ${values.beneficiary.trim()} registrado nesta demonstração.`,
    );
    setValues(EMPTY);
    setTouched({});
    setSubmitted(false);
    queueMicrotask(() => document.getElementById('pagamento-sucesso')?.focus());
  }

  const lineMessage = !values.line.trim()
    ? 'Informe a linha digitável.'
    : 'A linha digitável precisa ter 47 ou 48 números.';
  const nameMessage = !values.beneficiary.trim()
    ? 'Informe o beneficiário.'
    : 'Use entre 3 e 80 caracteres, sem símbolos incomuns.';

  return (
    <>
      <section className="page-intro" aria-labelledby="titulo-pagina">
        <p className="eyebrow mb-1">Boletos</p>
        <h1 id="titulo-pagina" className="page-title" tabIndex={-1}>
          Pagamentos
        </h1>
        <p className="page-lead">Pague um boleto fictício ou veja os dados para recebimento.</p>
      </section>

      <div className="row g-4">
        <div className="col-lg-7">
          <section className="panel" aria-labelledby="realizar-pagamento">
            <h2 id="realizar-pagamento" className="h4">
              Realizar pagamento
            </h2>
            <p className="page-lead mb-3">Nenhum boleto é enviado para compensação.</p>

            {success ? (
              <div id="pagamento-sucesso" className="alert alert-success" role="status" tabIndex={-1}>
                {success}
              </div>
            ) : null}

            <form className="money-form" noValidate onSubmit={submit} aria-labelledby="realizar-pagamento">
              <div className="mb-3">
                <label className="form-label" htmlFor="boleto-linha">
                  Linha digitável
                </label>
                <input
                  id="boleto-linha"
                  className="form-control"
                  type="text"
                  value={values.line}
                  inputMode="numeric"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="47 ou 48 números"
                  aria-invalid={show(lineInvalid, Boolean(touched.line), submitted)}
                  aria-describedby={
                    show(lineInvalid, Boolean(touched.line), submitted)
                      ? 'boleto-linha-erro'
                      : 'boleto-linha-dica'
                  }
                  onBlur={() => touch('line')}
                  onChange={(event) => update('line', event.target.value)}
                />
                <p id="boleto-linha-dica" className="form-text">
                  Pontos e espaços são ignorados.
                </p>
                {show(lineInvalid, Boolean(touched.line), submitted) ? (
                  <p id="boleto-linha-erro" className="invalid-feedback d-block" role="alert">
                    {lineMessage}
                  </p>
                ) : null}
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="boleto-beneficiario">
                  Beneficiário
                </label>
                <input
                  id="boleto-beneficiario"
                  className="form-control"
                  type="text"
                  value={values.beneficiary}
                  autoComplete="off"
                  aria-invalid={show(nameInvalid, Boolean(touched.beneficiary), submitted)}
                  aria-describedby={
                    show(nameInvalid, Boolean(touched.beneficiary), submitted)
                      ? 'boleto-beneficiario-erro'
                      : undefined
                  }
                  onBlur={() => touch('beneficiary')}
                  onChange={(event) => update('beneficiary', event.target.value)}
                />
                {show(nameInvalid, Boolean(touched.beneficiary), submitted) ? (
                  <p id="boleto-beneficiario-erro" className="invalid-feedback d-block" role="alert">
                    {nameMessage}
                  </p>
                ) : null}
              </div>

              <div className="row g-3 mb-4">
                <div className="col-sm-6">
                  <label className="form-label" htmlFor="boleto-valor">
                    Valor
                  </label>
                  <input
                    id="boleto-valor"
                    className="form-control"
                    type="text"
                    value={values.amount}
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0,00"
                    aria-invalid={show(valueInvalid, Boolean(touched.amount), submitted)}
                    aria-describedby={
                      show(valueInvalid, Boolean(touched.amount), submitted)
                        ? 'boleto-valor-dica boleto-valor-erro'
                        : 'boleto-valor-dica'
                    }
                    onBlur={() => touch('amount')}
                    onChange={(event) => update('amount', event.target.value)}
                  />
                  <p id="boleto-valor-dica" className="form-text">
                    {account.balanceVisible
                      ? `Saldo disponível: ${formatBrl(account.balance)}.`
                      : 'O saldo está oculto na tela inicial.'}
                  </p>
                  {show(valueInvalid, Boolean(touched.amount), submitted) ? (
                    <p id="boleto-valor-erro" className="invalid-feedback d-block" role="alert">
                      {amountMessage(values.amount, account.balance)}
                    </p>
                  ) : null}
                </div>
                <div className="col-sm-6">
                  <label className="form-label" htmlFor="boleto-vencimento">
                    Vencimento
                  </label>
                  <input
                    id="boleto-vencimento"
                    className="form-control"
                    type="date"
                    value={values.dueDate}
                    autoComplete="off"
                    aria-invalid={show(dueInvalid, Boolean(touched.dueDate), submitted)}
                    aria-describedby={
                      show(dueInvalid, Boolean(touched.dueDate), submitted)
                        ? 'boleto-vencimento-erro'
                        : undefined
                    }
                    onBlur={() => touch('dueDate')}
                    onChange={(event) => update('dueDate', event.target.value)}
                  />
                  {show(dueInvalid, Boolean(touched.dueDate), submitted) ? (
                    <p id="boleto-vencimento-erro" className="invalid-feedback d-block" role="alert">
                      Informe um vencimento válido.
                    </p>
                  ) : null}
                </div>
              </div>

              <button type="submit" className="btn btn-primary">
                Pagar boleto
              </button>
            </form>
          </section>
        </div>

        <div className="col-lg-5">
          <section className="panel h-100" aria-labelledby="receber-pagamento">
            <h2 id="receber-pagamento" className="h4">
              Receber pagamento
            </h2>
            <p className="page-lead">
              Em um banco de verdade, aqui estaria o boleto ou o QR Code. Estes dados são
              ilustrativos.
            </p>
            <dl className="receive-list">
              <div>
                <dt>Beneficiário</dt>
                <dd>
                  {account.holder.firstName} {account.holder.lastName}
                </dd>
              </div>
              <div>
                <dt>Instituição</dt>
                <dd>FakeBank (000)</dd>
              </div>
              <div>
                <dt>Agência</dt>
                <dd translate="no">{account.holder.agency}</dd>
              </div>
              <div>
                <dt>Conta</dt>
                <dd translate="no">{account.holder.account}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}
