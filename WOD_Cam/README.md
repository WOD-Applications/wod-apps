# WOD Cam

Application Expo pour iOS et Android. Le parcours permet de régler un time cap, de présenter l’athlète et son matériel devant la caméra, puis de lancer un décompte de 10 secondes avant l’effort. La vidéo s’arrête au time cap ou lorsque l’utilisateur termine manuellement.

## Démarrer

Depuis ce dossier, installer les dépendances avec `npm install`, puis lancer `npx expo start`. Les permissions caméra, micro et galerie sont déclarées dans `app.json`.

La vidéo est enregistrée dans la galerie de l’appareil avec Expo Camera et Expo Media Library.
