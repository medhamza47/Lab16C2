import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';

const endpoint = process.env.REACT_APP_GRAPHQL_URL || '/graphql';

export const client = new ApolloClient({
  link: createHttpLink({ uri: endpoint, credentials: 'same-origin' }),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: { fetchPolicy: 'network-only' },
    query: { fetchPolicy: 'network-only' },
  },
});
