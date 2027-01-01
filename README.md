# HeroSheet

Fiches de héros et carnet de campagne en français, pour jouer à HeroQuest avec un iPhone posé à côté du plateau. Un seul téléphone suit tout le groupe. L’application officielle sur iPad garde le rôle de Zargon ; les deux ne communiquent pas.

Projet personnel et indépendant, sans lien avec Hasbro ni Avalon Hill. Aucune carte ni illustration officielle dans ce dépôt.

## Ce que fait l’app

- **Table** : les quatre héros d’un coup d’œil, avec PV, dés, talents, sorts et états (venin, immobilisé, rejetons).
- **Héros** : fiche, sac, sorts et talents. L’équipement et les artefacts comptent dans les dés et les PV.
- **Ville** ou **Quête** : départ, groupe, armurerie, alchimiste, puis bilan.
- **Carnet** : quêtes jouées, copies de sauvegarde, mode de mort (Standard, Héroïque, Saga).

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
| `js/vues.js` | Écrans |
| `js/app.js` | Actions des boutons, stockage, photos |
| `sw.js` | Hors ligne, en partie généré par `outils/version.mjs` |

À respecter :

- Ne jamais renommer une clé de `donnees.js` ni réordonner les talents : les sauvegardes s’en servent.
- Garder l’import des sauvegardes de La Guilde (versions 1 et 2).
- Ne pas afficher d’avance le titre d’une quête ni le nom d’un artefact.
- Ne pas déposer ici de scans, de photos de cartes ni de sauvegardes personnelles.

Polices Almendra et Alegreya Sans, licence SIL OFL (`assets/polices/LICENCES.txt`).
