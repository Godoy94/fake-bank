import { useMemo, useState } from 'react';
import { TransactionList } from '../components/TransactionList';
import { useAccount } from '../core/account-context';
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

export function ExtractPage() {
  const account = useAccount();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<KindFilter>('todos');
  const [period, setPeriod] = useState<PeriodFilter>('todos');

  const results = useMemo(
    () => filterTransactions(account.movements, { query, kind, period }),
    [account.movements, query, kind, period],
  );
  const filteredNet = useMemo(() => balanceFrom(0, results), [results]);
  const filtersDirty = query.trim() !== '' || kind !== 'todos' || period !== 'todos';

  function clearFilters() {
    setQuery('');
    setKind('todos');
    setPeriod('todos');
  }

  return (
    <>
      <section className="page-intro" aria-labelledby="titulo-pagina">
        <p className="eyebrow mb-1">Conta corrente</p>
        <h1 id="titulo-pagina" className="page-title" tabIndex={-1}>
          Extrato
        </h1>
        <p className="page-lead">
          Entradas e saídas da demonstração. Os filtros valem só para esta lista.
        </p>
      </section>

      <form className="panel filter-bar mb-4" role="search" aria-labelledby="filtros-titulo">
        <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
          <h2 id="filtros-titulo" className="h5 mb-0">
            Filtros
          </h2>
          {filtersDirty ? (
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={clearFilters}>
              Limpar filtros
            </button>
          ) : null}
        </div>

        <div className="row g-3">
          <div className="col-12 col-lg-6">
            <label className="form-label" htmlFor="busca">
              Buscar
            </label>
            <input
              id="busca"
              className="form-control"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nome, tipo ou valor"
              autoComplete="off"
            />
          </div>
          <div className="col-12 col-sm-6 col-lg-3">
            <label className="form-label" htmlFor="tipo">
              Tipo
            </label>
            <select
              id="tipo"
              className="form-select"
              name="tipo"
              value={kind}
              onChange={(event) => setKind(asKindFilter(event.target.value))}
            >
              {KIND_FILTERS.map((option) => (
                <option value={option.value} key={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12 col-sm-6 col-lg-3">
            <label className="form-label" htmlFor="periodo">
              Período
            </label>
            <select
              id="periodo"
              className="form-select"
              name="periodo"
              value={period}
              onChange={(event) => setPeriod(asPeriodFilter(event.target.value))}
            >
              {PERIOD_FILTERS.map((option) => (
                <option value={option.value} key={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>

      <section className="panel" aria-labelledby="resultado-titulo">
        <div className="d-flex flex-wrap justify-content-between align-items-baseline gap-2 mb-2">
          <h2 id="resultado-titulo" className="h5 mb-0">
            Movimentações
          </h2>
          <p className="filter-summary mb-0" aria-live="polite">
            {results.length} de {account.movements.length} movimentações. Soma do filtro:{' '}
            {formatBrl(filteredNet)}
          </p>
        </div>
        <TransactionList
          items={results}
          label="Movimentações filtradas"
          emptyMessage="Nenhuma movimentação encontrada para os filtros atuais."
        />
      </section>
    </>
  );
}
