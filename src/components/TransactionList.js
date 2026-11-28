import { useQuery } from '@apollo/client';
import { GET_ALL_TRANSACTIONS, GET_COMPTE_TRANSACTIONS } from '../graphql/queries';
import { transactionLabels, TypeTransaction } from '../graphql/types';
import { currency, errorMessage, transactionDate } from '../format';

export default function TransactionList({ comptes, selectedId, onSelect }) {
  const historique = useQuery(GET_ALL_TRANSACTIONS, { skip: Boolean(selectedId) });
  const parCompte = useQuery(GET_COMPTE_TRANSACTIONS, { variables: { id: selectedId }, skip: !selectedId });
  const result = selectedId ? parCompte : historique;
  const transactions = selectedId ? result.data?.compteTransactions : result.data?.allTransactions;

  return (
    <section className="panel">
      <h2 className="section-title">Historique des transactions</h2>
      <label className="field mt-3">Afficher les transactions
        <select className="control" value={selectedId} onChange={(event) => onSelect(event.target.value)}>
          <option value="">Tous les comptes</option>
          {comptes.map((compte) => <option key={compte.id} value={compte.id}>Compte nº {compte.id}</option>)}
        </select>
      </label>
      {result.loading && <p className="mt-3" role="status">Chargement de l’historique…</p>}
      {result.error && <p className="danger mt-3" role="alert">{errorMessage(result.error)}</p>}
      {transactions?.length === 0 && <p className="mt-3 text-slate-600">Aucune transaction enregistrée.</p>}
      <ul className="mt-3 divide-y divide-slate-200">
        {transactions?.map((transaction) => {
          const depot = transaction.type === TypeTransaction.DEPOT;
          return (
            <li key={transaction.id} className="flex items-start justify-between gap-3 py-3">
              <div>
                <p className="font-semibold">{transactionLabels[transaction.type]} · Compte nº {transaction.compte.id}</p>
                <time className="text-sm text-slate-600" dateTime={transaction.date}>{transactionDate(transaction.date)}</time>
              </div>
              <strong className={depot ? 'text-teal-800' : 'text-rose-800'}>
                {currency(depot ? transaction.montant : -transaction.montant)}
              </strong>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
