import { useMutation, useQuery } from '@apollo/client';
import { useState } from 'react';
import { DELETE_COMPTE } from '../graphql/mutations';
import { GET_ALL_COMPTES, GET_COMPTE_BY_ID, GET_COMPTE_BY_TYPE, GET_TOTAL_SOLDE } from '../graphql/queries';
import { compteLabels } from '../graphql/types';
import { creationDate, currency, errorMessage } from '../format';

export default function CompteList({ comptes, selectedId, onSelect, onDeleted }) {
  const [type, setType] = useState('');
  const filtrage = useQuery(GET_COMPTE_BY_TYPE, { variables: { type }, skip: type === '' });
  const detail = useQuery(GET_COMPTE_BY_ID, { variables: { id: selectedId }, skip: selectedId === '' });
  const [deleteCompte, suppression] = useMutation(DELETE_COMPTE, {
    refetchQueries: [GET_ALL_COMPTES, GET_COMPTE_BY_TYPE, GET_TOTAL_SOLDE],
  });
  const result = type ? filtrage : comptes;
  const liste = type ? result.data?.findCompteByType : result.data?.allComptes;
  const selection = detail.data?.compteById;

  async function remove() {
    if (!selection || suppression.loading || !window.confirm('Supprimer le compte nº ' + selection.id + ' ?')) return;
    try {
      await deleteCompte({ variables: { id: selection.id } });
      onDeleted(selection.id);
    } catch {
      // Apollo exposes the error beside the selected account.
    }
  }

  return (
    <section className="panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title">Comptes</h2>
        <label className="field">Filtrer par type
          <select className="control" value={type} onChange={(event) => setType(event.target.value)}>
            <option value="">Tous</option>
            {Object.entries(compteLabels).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
          </select>
        </label>
      </div>

      {result.loading && <p className="mt-3" role="status">Chargement des comptes…</p>}
      {result.error && <p className="danger mt-3" role="alert">{errorMessage(result.error)}</p>}
      {liste?.length === 0 && <p className="mt-3 text-slate-600">Aucun compte trouvé.</p>}
      <ul className="mt-3 divide-y divide-slate-200">
        {liste?.map((compte) => (
          <li key={compte.id}>
            <button type="button" aria-pressed={selectedId === compte.id}
              className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-3 text-left hover:bg-slate-100 aria-pressed:bg-teal-50"
              onClick={() => { suppression.reset(); onSelect(compte.id); }}>
              <span>Compte nº {compte.id} · {compteLabels[compte.type]}</span>
              <strong>{currency(compte.solde)}</strong>
            </button>
          </li>
        ))}
      </ul>

      {selectedId && (
        <div className="mt-4 rounded-lg bg-slate-50 p-4">
          <h3 className="font-semibold">Détails du compte</h3>
          {detail.loading && <p role="status">Chargement de la fiche…</p>}
          {detail.error && <p className="danger" role="alert">{errorMessage(detail.error)}</p>}
          {detail.data && !selection && <p>Compte introuvable.</p>}
          {selection && selection.id === selectedId && (
            <>
              <p>Compte nº {selection.id} · {compteLabels[selection.type]}</p>
              <p>Créé le {creationDate(selection.dateCreation)}</p>
              <p>Solde disponible · <strong>{currency(selection.solde)}</strong></p>
              <button type="button" disabled={suppression.loading}
                className="mt-2 text-sm font-semibold text-rose-800 underline disabled:opacity-50"
                onClick={remove}>Supprimer le compte</button>
            </>
          )}
          {suppression.error && <p className="danger mt-2" role="alert">{errorMessage(suppression.error)}</p>}
        </div>
      )}
    </section>
  );
}
