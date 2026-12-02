import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TransactionList } from '../components/TransactionList';
import { useAccount } from '../core/account-context';
import { formatBrl } from '../core/money';

export function HomePage() {
  const account = useAccount();
  const [confirmingReset, setConfirmingReset] = useState(false);
  const summary = account.monthSummary;

  function restore() {
    account.resetDemo();
    setConfirmingReset(false);
  }

  return (
    <>
      <section className="page-intro" aria-labelledby="titulo-pagina">
        <p className="eyebrow mb-1">Conta corrente</p>
        <h1 id="titulo-pagina" className="page-title" tabIndex={-1}>
          Olá, {account.holder.firstName}
        </h1>
        <p className="page-lead">
          Resumo da conta de demonstração. Nada aqui é uma operação bancária real.
        </p>
      </section>

      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-6">
          <article className="balance-panel h-100" aria-labelledby="saldo-titulo">
            <div className="d-flex justify-content-between align-items-start gap-3">
              <h2 id="saldo-titulo" className="h6 text-uppercase balance-label mb-0">
                Saldo disponível
              </h2>
              <button
                type="button"
                className="btn btn-sm balance-toggle"
                onClick={() => account.toggleBalance()}
                aria-pressed={account.balanceVisible}
                aria-controls="saldo-valor"
              >
                {account.balanceVisible ? 'Ocultar saldo' : 'Mostrar saldo'}
              </button>
            </div>
            <p id="saldo-valor" className="balance-value">
              {account.balanceVisible ? (
                formatBrl(account.balance)
              ) : (
                <>
                  <span aria-hidden="true">R$ ••••••</span>
                  <span className="visually-hidden">Saldo oculto</span>
                </>
              )}
            </p>
            <p className="account-meta mb-0">
              Agência <span translate="no">{account.holder.agency}</span> · Conta{' '}
              <span translate="no">{account.holder.account}</span>
            </p>
          </article>
        </div>

        <div className="col-6 col-lg-3">
          <article className="panel summary-panel h-100" aria-labelledby="entradas-titulo">
            <h2 id="entradas-titulo" className="summary-label">
              Entradas no mês
            </h2>
            <p className="summary-value credit mb-0">
              {account.balanceVisible ? (
                formatBrl(summary.income)
              ) : (
                <>
                  <span aria-hidden="true">••••</span>
                  <span className="visually-hidden">Valor oculto</span>
                </>
              )}
            </p>
          </article>
        </div>

        <div className="col-6 col-lg-3">
          <article className="panel summary-panel h-100" aria-labelledby="saidas-titulo">
            <h2 id="saidas-titulo" className="summary-label">
              Saídas no mês
            </h2>
            <p className="summary-value debit mb-0">
              {account.balanceVisible ? (
                formatBrl(summary.expense)
              ) : (
                <>
                  <span aria-hidden="true">••••</span>
                  <span className="visually-hidden">Valor oculto</span>
                </>
              )}
            </p>
          </article>
        </div>
      </div>

      <section className="mb-4" aria-labelledby="atalhos-titulo">
        <h2 id="atalhos-titulo" className="h5 mb-3">
          Atalhos
        </h2>
        <div className="row g-3">
          <div className="col-12 col-md-4">
            <Link className="action-card" to="/pix">
              <span className="action-kicker">Pix</span>
              <span className="action-title">Enviar transferência</span>
              <span className="action-text">Informe a chave, o valor e uma descrição.</span>
            </Link>
          </div>
          <div className="col-12 col-md-4">
            <Link className="action-card" to="/pagamentos">
              <span className="action-kicker">Pagamentos</span>
              <span className="action-title">Pagar boleto</span>
              <span className="action-text">Use uma linha digitável de demonstração.</span>
            </Link>
          </div>
          <div className="col-12 col-md-4">
            <Link className="action-card" to="/extrato">
              <span className="action-kicker">Extrato</span>
              <span className="action-title">Filtrar movimentações</span>
              <span className="action-text">Busque por texto, tipo ou período.</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="panel" aria-labelledby="recentes-titulo">
        <div className="d-flex justify-content-between align-items-baseline gap-3 mb-2">
          <h2 id="recentes-titulo" className="h5 mb-0">
            Últimas movimentações
          </h2>
          <Link to="/extrato">Ver extrato</Link>
        </div>
        <TransactionList
          items={account.recent}
          masked={!account.balanceVisible}
          label="Últimas movimentações"
          emptyMessage="Nenhuma movimentação recente."
        />
      </section>

      <div className="mt-4">
        {confirmingReset ? (
          <div className="panel" role="group" aria-labelledby="restaurar-titulo">
            <p id="restaurar-titulo" className="mb-3">
              Restaurar o saldo e o extrato iniciais? Transferências e pagamentos desta sessão
              serão apagados.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={restore}>
                Confirmar restauração
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setConfirmingReset(false)}
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn btn-outline-secondary" onClick={() => setConfirmingReset(true)}>
            Restaurar dados de demonstração
          </button>
        )}
      </div>
    </>
  );
}
