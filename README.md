# WOD Apps

Ce dossier regroupe **WOD Cam** et **WOD Timer** dans un espace de travail npm commun.

## Structure

- `WOD_Cam/` : application de vidéo de WOD.
- `WOD_Timer/` : application de timer d’entraînement.
- `packages/wod-ui/` : éléments communs aux deux apps : palette, marque, bouton d’action et formatage des durées.
- `CHARTE_GRAPHIQUE_WOD_APPS.md` : référence des règles visuelles partagées.

## Installation et lancement

Installer les dépendances depuis ce dossier, à la racine `WOD_App` :

```sh
npm install
```

Lancer une application :

```sh
npm run start:cam
npm run start:timer
```

Lancer directement sur un appareil ou simulateur :

```sh
npm run android:cam
npm run android:timer
npm run ios:cam
npm run ios:timer
```

Le fichier `package-lock.json` à la racine est le verrou commun des dépendances du workspace.

## Contrôles de qualité

Exécuter `npm run check` avant chaque commit de fonctionnalité. Voir le [guide des contrôles](docs/CONTROLES_QUALITE.md).

## Architecture

Voir le [guide de navigation et des écrans](docs/ARCHITECTURE.md).
