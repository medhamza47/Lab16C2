import { useMutation } from '@apollo/client';
import { useState } from 'react';
import { SAVE_COMPTE } from '../graphql/mutations';
import { GET_ALL_COMPTES, GET_TOTAL_SOLDE, GET_COMPTE_BY_TYPE } from '../graphql/queries';
import { compteLabels, TypeCompte } from '../graphql/types';
import { errorMessage } from '../format';

export default function CreateCompte({ onSuccess }) {
  const [solde, setSolde] = useState('');
  const [type, setType] = useState(TypeCompte.COURANT);
  const [saveCompte, { loading, error, reset }] = useMutation(SAVE_COMPTE, {
    refetchQueries: [GET_ALL_COMPTES, GET_TOTAL_SOLDE, GET_COMPTE_BY_TYPE],
  });

  async function submit(event) {
    event.preventDefault();
    const value = Number(solde);
    if (loading || solde === '' || !Number.isFinite(value) || value < 0) return;
    try {
      const { data } = await saveCompte({ variables: { compte: { solde: value, type } } });
      setSolde('');
      setType(TypeCompte.COURANT);
      onSuccess(data.saveCompte);
    } catch {
      // Apollo exposes the error beside the form.
    }
  }

  return (
    <section className="panel">
      <h2 className="section-title">Créer un compte</h2>
      <form className="mt-4 space-y-3" onSubmit={submit} onChange={() => error && reset()}>
        <fieldset disabled={loading} className="grid gap-3 sm:grid-cols-2">
          <label className="field">Solde initial (€)
            <input className="control" type="number" min="0" max="1000000000" step="0.01" required
              value={solde} onChange={(event) => setSolde(event.target.value)} />
          </label>
          <label className="field">Type de compte
            <select className="control" value={type} onChange={(event) => setType(event.target.value)}>
              {Object.entries(compteLabels).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
            </select>
          </label>
        </fieldset>
        {error && <p className="danger" role="alert">{errorMessage(error)}</p>}
        <button className="primary" type="submit" disabled={loading}>{loading ? 'Création…' : 'Créer le compte'}</button>
      </form>
    </section>
  );
}
