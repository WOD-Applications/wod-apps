# Changelog — WOD Timer

Les changements importants de WOD Timer sont consignés ici, par version.

## [0.2.0] — En préparation

### Ajouté
- Interface en français et en anglais selon la langue du téléphone, avec l’anglais par défaut.

### Corrigé
- Durée du Tabata fixée à 4 minutes, avec le dernier repos.
- Durée de l’EMOM fixée à 10 minutes.
- Décompte de préparation de 10 secondes séparé de la durée du WOD.

### Modifié
- Boutons de réglage, sélections et cartes partagés avec WOD Cam.
- Gestion des zones sûres avec `react-native-safe-area-context`.

### Technique
- Séparation des écrans et de la logique métier.
- Navigation migrée vers Expo Router.
- Ajout des contrôles ESLint, TypeScript et des tests unitaires dans GitHub Actions.

## [0.1.0]

### Ajouté
- Configuration des séances Tabata, EMOM et personnalisées.
- Chronomètre avec phases d’effort et de repos, signaux sonores, pause et reprise.
- Affichage de la version et lien vers la politique de confidentialité.
