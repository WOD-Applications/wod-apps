# Contrôles de qualité

## Avant chaque commit de fonctionnalité

Depuis la racine du projet, utiliser la version de Node.js indiquée dans `.nvmrc` (Node.js 24).

```sh
npm ci
npm run check
```

`npm run check` lance les trois contrôles suivants.

| Commande | Vérification |
| --- | --- |
| `npm run lint` | ESLint avec la configuration Expo, sans avertissement accepté |
| `npm run typecheck` | TypeScript pour WOD Timer et WOD Cam |
| `npm test` | Tests unitaires du chronométrage, de la finalisation vidéo et des traductions |

Après l’installation initiale, relancer simplement `npm run check`. Relancer `npm ci` si les dépendances changent.

## GitHub Actions

Le workflow `Qualité des applications` s’exécute à chaque push sur une branche et à chaque pull request. Il peut aussi être lancé depuis l’onglet Actions sur une branche où le workflow existe. Le résultat apparaît dans GitHub Actions et sur la pull request.

Le workflow installe les dépendances depuis `package-lock.json`, puis exécute `npm run check`. Un échec bloque le contrôle. Aucun déploiement ni accès à un appareil physique n’est effectué.

## Périmètre des tests

Les tests du Timer vérifient les durées et transitions des phases, notamment le dernier repos du Tabata et les séances personnalisées. Les tests de Cam simulent le résultat de l’enregistrement, l’autorisation d’accès à la galerie et la sauvegarde. Les tests des traductions vérifient le choix de langue et les paramètres des messages.

Les tests unitaires simulent les services natifs. Vérifier également l’enregistrement et l’affichage sur appareil avant une livraison.
