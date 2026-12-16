# Charte graphique commune — WOD Timer & WOD Cam

**Version :** 1.0 — proposition de référence  
**Mise à jour :** 4 décembre 2026  
**Périmètre :** identité et composants partagés des applications WOD Timer et WOD Cam.

## 1. Intention

WOD Timer et WOD Cam appartiennent à la même famille d’applications d’entraînement. Elles partagent une interface sombre, lisible et directe, avec le vert comme accent principal. Chaque app conserve les contrôles et les écrans nécessaires à son usage : gérer une séance dans WOD Timer, filmer un WOD dans WOD Cam.

Principes de conception :

- privilégier la lisibilité, y compris à distance pendant une séance ;
- garder une interface simple, contrastée et sans effet 3D ;
- réserver les grands chiffres et les couleurs franches aux informations importantes ;
- utiliser les mêmes règles visuelles dans les deux apps, sans dupliquer les fonctions propres à chacune.

## 2. Palette commune

Les valeurs ci-dessous reprennent les couleurs déjà utilisées dans les deux applications.

| Rôle | Couleur | Valeur |
| --- | --- | --- |
| Fond principal | Anthracite | `#171A1F` |
| Carte et panneau | Gris charbon | `#20242B` |
| Surface surélevée | Gris ardoise | `#292E36` |
| Contour, séparateur, piste | Gris acier | `#3A4049` |
| Texte principal | Blanc doux | `#F7F8FA` |
| Texte secondaire | Gris clair | `#A8AFB8` |
| Accent principal, action, effort | Vert | `#47C97A` |
| Repos et information secondaire | Bleu cyan | `#55B8E8` |
| Décompte de départ et fin de séance | Orange | `#FFB547` |
| Enregistrement actif ou erreur | Rouge | `#FF5D62` |

### Sens des couleurs

- **Vert** : action principale, sélection active et phase d’effort.
- **Bleu cyan** : phase de repos dans WOD Timer. Ne pas l’utiliser comme couleur générique de sélection.
- **Orange** : décompte de départ et état de fin de séance.
- **Rouge** : enregistrement actif, arrêt ou erreur nécessitant l’attention.
- Une information importante ne doit pas être transmise par la couleur seule : ajouter un libellé, une icône ou une forme distincte.

## 3. Typographie

- Utiliser la police système sans empattement, disponible sur iOS et Android.
- Réserver les graisses fortes (800–900) aux noms d’app, titres, durées et actions principales.
- Écrire les noms d’app, les titres de section et les libellés courts en capitales.
- Utiliser un espacement de lettres modéré pour les libellés de section ; éviter cet effet sur les textes longs.
- Utiliser des chiffres à largeur fixe pour les chronomètres et durées afin d’éviter les décalages pendant le décompte.
- Garder les textes secondaires en gris clair et avec une taille suffisante pour rester lisibles sur fond sombre.

## 4. En-tête et hiérarchie des écrans

Les écrans de configuration suivent la même hiérarchie :

1. **Nom de l’application**, centré horizontalement : « WOD TIMER » ou « WOD CAM ».
2. **Titre d’écran**, en capitales : par exemple « CONFIGURATION ».
3. Contenu, puis action principale.

Ne pas ajouter de libellé de contexte tel que « TA SÉANCE » ou « TON WOD » entre le nom de l’application et le titre.

Le nom d’app doit conserver la même taille, graisse, couleur et position par rapport à la zone sûre sur les deux applications.

### Version de l’application

Afficher « Version X.Y.Z » discrètement, centré tout en bas de l’écran de configuration. Lire le numéro depuis la configuration de l’app afin qu’il reste synchronisé avec sa version publiée.

## 5. Cartes, commandes et boutons

### Cartes

- Fond : `#20242B`.
- Contour : `#3A4049`, fin et discret.
- Rayon : environ 16–18 px.
- Espacement intérieur : environ 16–18 px.
- Un panneau peut être sans contour si sa séparation avec le fond reste claire ; utiliser alors la même teinte de panneau dans les deux apps.

### Commandes « − / + »

- Utiliser le même format, le même contour et la même taille tactile dans les deux applications.
- Taille de cible recommandée : au moins 44 × 44 px.
- Garder la valeur au centre et la rendre plus visible que les commandes secondaires.

### Sélections et boutons secondaires

- État inactif : fond de panneau, contour gris acier, texte gris clair.
- État sélectionné : fond vert ou vert assombri, contour vert et texte à contraste élevé.
- Réserver le bleu à la signification « repos » dans WOD Timer.

### Action principale

- Bouton large, facile à toucher, avec fond vert `#47C97A` et texte anthracite `#171A1F`.
- Hauteur visuelle recommandée : 56–60 px ; rayon : 12–14 px.
- Le libellé doit décrire l’action : « CONTINUER », « OUVRIR LA CAMÉRA », etc.
- N’afficher qu’une action principale dominante par écran.

## 6. Écrans d’activité

### WOD Timer

- Le temps restant est l’élément le plus visible de l’écran en cours.
- Afficher clairement la phase et le numéro du tour.
- Garder la sémantique des couleurs : effort vert, repos bleu cyan, départ et fin orange.
- Rendre les commandes secondaires moins dominantes que le chronomètre.

### WOD Cam

- La prévisualisation vidéo reste prioritaire pendant le tournage.
- Afficher le décompte ou le time cap en grands chiffres à contraste élevé.
- Utiliser des commandes caméra discrètes, faciles à reconnaître et visibles sur la vidéo.
- Réserver le rouge à l’enregistrement actif ou à l’arrêt ; le vert reste la couleur de marque et des actions.

## 7. Icônes et identité

- Garder une icône propre à chaque app : chronomètre pour WOD Timer, caméra pour WOD Cam.
- Harmoniser le fond sombre, le contraste, le niveau de détail et le traitement des accents verts et bleus.
- Ne pas ajouter le symbole du chronomètre à l’icône WOD Cam : les deux pictogrammes doivent rester distincts.

## 8. Adaptation et accessibilité

- Respecter les zones sûres iOS et Android et éviter le chevauchement avec la barre système.
- Adapter les espacements et la taille des titres à l’écran, sans couper les libellés.
- Garder les commandes utilisables en portrait et en paysage lorsque l’écran le permet.
- Maintenir un contraste élevé entre texte, fond, contours et états sélectionnés.
- Éviter les animations décoratives qui gênent la lecture du timer ou la prise de vue.

## 9. Règle de partage entre les applications

Une demande concernant une couleur, un style de texte, un bouton, une carte, l’en-tête ou une règle de mise en page commune doit être appliquée à **WOD Timer et WOD Cam**, puis reflétée dans cette charte.

Une demande liée au fonctionnement propre d’une app reste dans cette app, sauf si elle modifie aussi un composant visuel partagé. Dans les deux conversations, signaler explicitement la portée de la demande : **WOD Timer**, **WOD Cam** ou **les deux**.

Cette charte sert de référence commune aux deux conversations. Elle décrit la direction visuelle ; les écrans spécifiques gardent la priorité fonctionnelle propre à chaque application.

Les éléments graphiques et utilitaires réellement communs sont regroupés dans `packages/wod-ui/` : les couleurs dans `src/tokens.ts`, la marque, le squelette d’écran, les boutons d’action et de réglage +/−, les cartes, les boutons de sélection et le formatage de durée. Les sélections peuvent être teintées, pleines ou surélevées selon leur usage. Le grand chronomètre et la prévisualisation caméra restent propres à leurs applications. Toute modification d’un élément partagé doit être faite dans ce package pour qu’elle soit reprise par WOD Cam et WOD Timer.

Les zones sûres sont gérées par `react-native-safe-area-context` à la racine des deux applications. Les écrans et la caméra respectent les marges du système pour préserver la visibilité des commandes.
