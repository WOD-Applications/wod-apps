# Navigation et écrans

## WOD Timer

WOD Timer utilise Expo Router. Les routes de `src/app/` correspondent à la configuration, la préparation, le chronomètre et le résultat. Leurs vues vivent dans `src/screens/`. Le layout racine conserve le fournisseur de langue et `WorkoutProvider` pendant les changements de route.

Le contrôleur dans `src/workoutContext.tsx` gère les réglages, les phases, les signaux et la pause. Les calculs de durée et de transition restent testables séparément dans `src/workoutTiming.ts`. Une séance active ramène les routes de configuration et de préparation vers le chronomètre. Un lien vers un chronomètre sans séance active revient à la configuration.

Les transitions utilisent le remplacement de route pour éviter de revenir à une ancienne séance avec le bouton retour. Le résultat permet de relancer une séance ou de revenir aux réglages.

## WOD Cam

Le parcours caméra dépend de la durée de vie de l’enregistrement. `App.tsx` choisit l’écran à afficher et `src/useRecordingController.ts` coordonne les permissions, le décompte et la sauvegarde. Les vues de configuration, caméra et résultat sont dans `src/screens/`. La caméra reste montée pendant le passage du décompte à l’effort.

La finalisation indépendante des services natifs reste dans `src/finalizeRecording.ts` et dispose de tests unitaires.

## Vérification

Depuis la racine, lancer `npm run check`. Vérifier sur appareil les parcours de démarrage, pause, reprise, fin et relance du Timer, ainsi que l’autorisation, l’arrêt manuel et la sauvegarde au time cap de Cam.
