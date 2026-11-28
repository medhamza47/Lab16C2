import { useMutation } from '@apollo/client';
import { useState } from 'react';
import { ADD_TRANSACTION } from '../graphql/mutations';
import {
  GET_ALL_COMPTES, GET_ALL_TRANSACTIONS, GET_COMPTE_BY_ID, GET_COMPTE_BY_TYPE,
  GET_COMPTE_TRANSACTIONS, GET_TOTAL_SOLDE, GET_TRANSACTION_STATS,
} from '../graphql/queries';
import { compteLabels, transactionLabels, TypeTransaction } from '../graphql/types';
import { errorMessage } from '../format';

export default function TransactionForm({ comptes, selectedId, onSelect, onSuccess }) {
  const [montant, setMontant] = useState('');
  const [type, setType] = useState(TypeTransaction.DEPOT);
  const [addTransaction, { loading, error, reset }] = useMutation(ADD_TRANSACTION, {
    refetchQueries: [
      GET_ALL_COMPTES, GET_COMPTE_BY_ID, GET_COMPTE_BY_TYPE, GET_TOTAL_SOLDE,
      GET_COMPTE_TRANSACTIONS, GET_ALL_TRANSACTIONS, GET_TRANSACTION_STATS,
    ],
  });

  async function submit(event) {
    event.preventDefault();
    const value = Number(montant);
    if (loading || !selectedId || !Number.isFinite(value) || value <= 0) return;
    try {
      await addTransaction({ variables: { transactionRequest: { compteId: selectedId, type, montant: value } } });
      setMontant('');
      onSuccess();
    } catch {
      // Apollo exposes validation, balance and connection errors.
    }
  }

  return (
    <section className="panel">
      <h2 className="section-title">Ajouter une transaction</h2>
      {!comptes.length && <p className="mt-2 text-slate-600">Créez un compte pour enregistrer une transaction.</p>}
      <form className="mt-4 space-y-3" onSubmit={submit} onChange={() => error && reset()}>
        <fieldset disabled={loading || !comptes.length} className="grid gap-3 sm:grid-cols-2">
          <label className="field sm:col-span-2">Compte
            <select className="control" required value={selectedId} onChange={(event) => onSelect(event.target.value)}>
              <option value="">Sélectionner un compte</option>
              {comptes.map((compte) => <option key={compte.id} value={compte.id}>Nº {compte.id} · {compteLabels[compte.type]}</option>)}
            </select>
          </label>
          <label className="field">Opération
            <select className="control" value={type} onChange={(event) => setType(event.target.value)}>
              {Object.entries(transactionLabels).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
            </select>
          </label>
          <label className="field">Montant (€)
            <input className="control" type="number" min="0.01" max="1000000000" step="0.01" required
              value={montant} onChange={(event) => setMontant(event.target.value)} />
          </label>
        </fieldset>
        {error && <p className="danger" role="alert">{errorMessage(error)}</p>}
        <button className="primary" type="submit" disabled={loading || !selectedId}>{loading ? 'Enregistrement…' : 'Enregistrer'}</button>
      </form>
    </section>
  );
}
