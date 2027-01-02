# HeroSheet

Fiches de héros et carnet de campagne en français, pour jouer à HeroQuest avec un iPhone posé à côté du plateau. Un seul téléphone suit tout le groupe. L’application officielle sur iPad garde le rôle de Zargon ; les deux ne communiquent pas.

Projet personnel et indépendant, sans lien avec Hasbro ni Avalon Hill. Les portraits des héros (`assets/heros/`) et les illustrations des campagnes (`assets/campagnes/`) viennent des livrets du jeu (portraits agrandis par super-résolution), les couvertures des boîtes (`assets/boites/`) des pages produit de Hasbro ; elles appartiennent à Hasbro. Les faces de dés (`assets/des/`), la pièce d’or (`assets/piece.webp`) et les icônes peintes (`assets/icones/`) ont été fournies par le joueur (celles des sorts et des talents agrandies par super-résolution), sauf le dé rouge et la porte de ville, redessinés.

## Ce que fait l’app

- **Groupe** : les quatre héros d’un coup d’œil, avec PV, dés, talents, sorts et états (venin, immobilisé, rejetons).
- **Héros** : fiche, sac, sorts et talents. L’équipement et les artefacts comptent dans les dés, les PV et l’Esprit, et s’échangent entre héros.
- **Ville** ou **Quête** : choix du groupe parmi les onze personnages des boîtes possédées, armurerie, alchimiste, revente à moitié prix, puis bilan.
- **Carnet, Campagne** : boîtes jouées dans la campagne (à choisir dans la collection) et leur progression, export et import de la sauvegarde, quêtes jouées, réglages (mort Standard, Héroïque ou Saga).
- **Carnet, Collection** : boîtes possédées, nombre de quêtes, parties jouées et prix payé. Chaque quête terminée ajoute une partie à sa boîte. Les figurines de chaque boîte sont listées, à cocher une par une quand elles sont peintes.

Une quête lancée par erreur s’annule depuis l’onglet Quête ou le bilan : rien n’est inscrit au carnet et les héros retrouvent leur état du départ.

La sauvegarde exportée tient dans un seul fichier : héros, or, XP, équipement, talents, quêtes jouées, photos et collection.

Rien ne s’annule et aucun message ne surgit : un geste définitif (jeter, vendre, mourir, recommencer…) demande d’abord confirmation.

L’app est complète telle quelle. Deux fichiers d’images facultatifs et indépendants s’importent depuis les réglages de campagne et restent sur l’appareil : le thème Compagnon (décors, portraits) et les illustrations HQEE (objets, sorts, talents). Ils n’entrent ni dans les sauvegardes, ni dans le cache de l’app, ni dans ce dépôt.

Tout reste sur l’appareil. Aucun compte, aucun service externe. L’app fonctionne hors ligne après la première ouverture.

## Développement

Site statique, sans compilation.

```bash
npm start
```

Puis ouvrir http://localhost:8000. Après toute modification, mettre à jour le cache hors ligne et lancer les tests :

```bash
npm run version
```

```bash
npm test
```

| Fichier | Rôle |
| --- | --- |
| `js/donnees.js` | Héros, objets, sorts, quêtes |
| `js/talents.js` | Talents et quêtes de classe (règles maison) |
| `js/etat.js` | Règles, sauvegarde et import, sans affichage |
| `js/collection.js` | Boîtes possédées, prix et parties, gardés à part de la campagne (`herosheet-collection`) |
| `js/figurines.js` | Liste des figurines et du décor de chaque boîte, d’après les livrets de Hasbro |
| `js/vues.js` | Écrans |
| `js/theme-local.mjs` | Thème Compagnon importé par le joueur, gardé sur l’appareil |
| `js/illustrations.js` | Pack d’images HQEE importé par le joueur, gardé sur l’appareil, sinon les icônes de `assets/icones/` |
| `js/version.js` | Numéro affiché sur l’écran Groupe et dans le Carnet, à augmenter à chaque publication |
| `js/app.js` | Actions des boutons, stockage, photos |
| `sw.js` | Hors ligne, en partie généré par `outils/version.mjs` |

À respecter :

- Ne jamais renommer une clé de `donnees.js` ni réordonner les talents : les sauvegardes s’en servent.
- Ne rien écrire sous l’heure : iOS floute le haut de l’écran jusqu’à une vingtaine de points sous la zone sûre (`--tete` dans `style.css`).
- Ne pas caler la page installée sur `100dvh` : iOS ouvre l’app trop courte et la laisse ainsi, avec un vide sous les onglets. `100vh` (mode `standalone`) la force à prendre tout l’écran.
- Garder l’import des sauvegardes de La Guilde (versions 1 et 2).
- Ne pas afficher d’avance le titre d’une quête ni le nom d’un artefact : leur liste reste repliée, boîte par boîte.
- Ne pas déposer ici de scans, de photos de cartes, de thème, de pack d’illustrations ni de sauvegardes personnelles.
- Le dossier `v5/` contient La Guilde V5, une application distincte avec son propre cache. Les deux se modifient séparément.

Polices Guilde Bastion et Guilde Chronique, dérivées d’Alegreya Sans et d’Alegreya sous licence OFL (notices dans `assets/polices/`). Fond de parchemin repris de La Guilde V5.
