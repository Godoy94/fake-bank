import { formatDate } from '../core/format';
import { formatBrl } from '../core/money';
import { KIND_LABEL, type Transaction } from '../core/models';

export function TransactionList({
  items,
  masked = false,
  emptyMessage = 'Nenhuma movimentação.',
  label = 'Movimentações',
}: {
  items: readonly Transaction[];
  masked?: boolean;
  emptyMessage?: string;
  label?: string;
}) {
  return (
    <ul className="list-unstyled tx-list mb-0" aria-label={label}>
      {items.length === 0 ? (
        <li className="tx-empty">{emptyMessage}</li>
      ) : (
        items.map((item) => {
          const incoming = item.direction === 'credito';
          return (
            <li className="tx" key={item.id}>
              <div>
                <p className="tx-title mb-1">{item.description}</p>
                <p className="tx-meta mb-0">
                  <time dateTime={item.date}>{formatDate(item.date)}</time>
                  <span aria-hidden="true"> · </span>
                  <span>{KIND_LABEL[item.kind]}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{incoming ? 'Entrada' : 'Saída'}</span>
                </p>
              </div>
              <p className={incoming ? 'tx-amount mb-0 credit' : 'tx-amount mb-0 debit'}>
                {masked ? (
                  <>
                    <span aria-hidden="true">••••</span>
                    <span className="visually-hidden">Valor oculto</span>
                  </>
                ) : (
                  <>
                    <span className="visually-hidden">{incoming ? 'Entrada de' : 'Saída de'}</span>
                    {incoming ? '+' : '−'} {formatBrl(item.amount)}
                  </>
                )}
              </p>
            </li>
          );
        })
      )}
    </ul>
  );
}
