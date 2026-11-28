const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const localDate = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' });
const localTime = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });

export const currency = (amount) => euros.format(amount);
export const creationDate = (date) => localDate.format(new Date(date + 'T00:00:00'));
export const transactionDate = (date) => localTime.format(new Date(date));

export function errorMessage(error) {
  return error?.graphQLErrors?.[0]?.message || 'Impossible de joindre le service GraphQL. Vérifiez que le serveur est démarré.';
}
