import { ApolloProvider, useQuery } from '@apollo/client';
import { useState } from 'react';
import { client } from './apollo/client';
import CompteList from './components/CompteList';
import CreateCompte from './components/CreateCompte';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import { GET_ALL_COMPTES, GET_TOTAL_SOLDE, GET_TRANSACTION_STATS } from './graphql/queries';
import { currency } from './format';

function Statistiques() {
  const soldes = useQuery(GET_TOTAL_SOLDE);
  const mouvements = useQuery(GET_TRANSACTION_STATS);
  const solde = soldes.data?.totalSolde;
  const stats = mouvements.data?.transactionStats;
  const items = [
    ['Comptes', solde?.count, soldes],
    ['Solde total', solde && currency(solde.sum), soldes],
    ['Mouvements', stats?.count, mouvements],
    ['Dépôts et retraits', stats && currency(stats.sumDepots) + ' / ' + currency(stats.sumRetraits), mouvements],
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(([label, value, query]) => (
        <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm font-medium text-slate-600">{label}</dt>
          <dd className="mt-1 text-lg font-bold text-slate-900">{query.error ? 'Indisponible' : value ?? '…'}</dd>
        </div>
      ))}
    </dl>
  );
}

function GestionComptes() {
  const [compteId, setCompteId] = useState('');
  const [message, setMessage] = useState('');
  const comptes = useQuery(GET_ALL_COMPTES);
  const options = comptes.data?.allComptes ?? [];
  const selectedId = options.some((compte) => compte.id === compteId) ? compteId : '';

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-slate-950 text-white">
        <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Gestion des comptes et transactions</h1>
          <p className="mt-2 text-slate-300">Tableau de bord bancaire de démonstration</p>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        <Statistiques />
        {message && <p role="status" className="rounded-lg bg-teal-100 p-3 text-teal-950">{message}</p>}
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <div className="space-y-5">
            <CreateCompte onSuccess={(compte) => {
              setCompteId(compte.id);
              setMessage('Compte créé.');
            }} />
            <CompteList comptes={comptes} selectedId={selectedId} onSelect={setCompteId}
              onDeleted={(id) => {
                if (compteId === id) setCompteId('');
                setMessage('Compte supprimé.');
              }} />
          </div>
          <div className="space-y-5">
            <TransactionForm comptes={options} selectedId={selectedId} onSelect={setCompteId}
              onSuccess={() => setMessage('Transaction enregistrée.')} />
            <TransactionList comptes={options} selectedId={selectedId} onSelect={setCompteId} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return <ApolloProvider client={client}><GestionComptes /></ApolloProvider>;
}
