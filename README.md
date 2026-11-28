# TP 16 — Gestion des comptes et transactions

Application pédagogique réalisée avec React, Apollo Client et Tailwind CSS. L’API Spring Boot GraphQL du TP 15 est incluse et étendue dans `backend/`.

## Démarrage local

Prérequis : Node.js 22, npm, Java 17 et Maven.

1. Dans un terminal, exécuter `cd backend`, puis `mvn spring-boot:run`. L’API est disponible sur `http://localhost:8082/graphql`.
2. Dans un autre terminal, à la racine du dépôt, exécuter `npm install`, puis `npm start`.
3. Ouvrir `http://localhost:3000`. Le proxy de développement transmet les requêtes `/graphql` au backend.

La base H2 démarre vide et les données sont conservées pendant la session du serveur. Créer un compte avant d’enregistrer un dépôt ou un retrait. Les montants sont des données fictives en euros.

## Fonctionnalités

- Création, liste, filtrage et consultation des comptes courants et d’épargne.
- Dépôts et retraits, avec mise à jour du solde et contrôle du découvert par l’API.
- Historique global ou filtré par compte, avec récapitulatif des mouvements.
- Suppression d’un compte sans historique, après confirmation.
- Messages d’erreur GraphQL, indicateurs de chargement et interface adaptative.

Les opérations GraphQL sont dans `src/graphql/`. Les écrans sont assemblés dans `src/App.js` et utilisent les quatre composants du TP. `npm run build` produit les fichiers statiques. En déploiement, servir `/graphql` via un proxy de même origine vers Spring Boot, ou configurer `REACT_APP_GRAPHQL_URL` avant la compilation et autoriser l’origine du frontend si elle est différente.

L’application n’a pas été exécutée pour ce rendu. Les captures d’écran et les résultats de tests ne sont pas inclus.
