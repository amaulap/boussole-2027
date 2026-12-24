# Boussole 2027

Application web (mobile d'abord, utilisable hors ligne) qui aide un électeur français à se faire un avis **éclairé,
sourcé et personnel** avant 2027. Pour chaque question de société, le joueur parie sur un chiffre, découvre les faits,
ouvre les cartes qui répondent à ses questions, lit les meilleurs arguments de chaque camp, se positionne **à l'aveugle** (sans savoir qui défend quoi), puis découvre avec qui
il est d'accord et pourquoi. L'app ne dit jamais pour qui voter.

## Principes

- **Zéro invention** : aucun chiffre sans source (valeur, unité, période, organisme, lien, date de consultation) ;
  aucune position sans source primaire (programme, déclaration publique datée, vote au Parlement). Quand la source
  manque, la position reste « à vérifier » ou « non positionné » et n'entre pas dans le score.
- **Neutralité structurelle** : même gabarit pour tous, ordre aléatoire, au moins deux arguments pour et deux contre
  par question, pas de couleurs de partis, de photos ni de logos pendant la phase à l'aveugle.
- **Aucune donnée ne quitte l'appareil** : pas de compte, pas de traqueur, pas d'analytics, pas de police ni de
  ressource externe. Les réponses restent dans le navigateur (bouton « tout effacer »).
- **Méthode et limites visibles** : formules, exemple de calcul et biais sont décrits dans l'app (pages Méthode et Limites).

## État actuel (prototype)

3 thèmes : finances publiques, énergie, justice. Version 2 : les 16 questions suivent le même parcours
(pari, faits et cartes, débat, propositions anonymes, avis). Chiffres obtenus le 2026-12-24 avec `npm run validate-content` et
`npm run check-sources` (à relancer pour les valeurs à jour) :

- 3 thèmes, 16 questions, 49 indicateurs, 607 sources, 250 cartes, 41 mots expliqués, 35 candidats et partis (19 candidats, 16 partis) ;
  0 erreur de validation ;
- 616 entrées de position : 382 vérifiées, 76 « à vérifier », 158 « non positionné » (la couverture est donc inégale
  selon les candidats : seules les positions vérifiées comptent dans le score) ;
- aucun contenu factice, aucune source ni position de plus de 60 jours.

Le détail de la vérification indépendante est dans [docs/VERIFICATION.md](docs/VERIFICATION.md).

## Installation

Node.js 22 ou plus récent.

```bash
npm ci          # installe les dépendances
npm run dev     # serveur de développement
```

## Scripts npm

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement Vite |
| `npm run build` | validation stricte du contenu (`prebuild`), `tsc -b`, build Vite + service worker (PWA) dans `dist/` |
| `npm run preview` | sert `dist/` en local |
| `npm test` | tests Vitest (moteur de score, validation du contenu, écrans, manifeste PWA) |
| `npm run lint` | oxlint |
| `npm run validate-content` | valide le contenu avec les schémas zod (avertissements tolérés) |
| `npm run validate-content:strict` | idem, et refuse tout contenu FACTICE ; lancé avant chaque build |
| `npm run check-sources` | rapport : positions ou sources anciennes (> 60 jours), positions à vérifier ou non positionnées |
| `npm run appliquer-via-parti` | copie la promesse vérifiée d'un parti vers son candidat silencieux ; idempotent |
| `npm run compare-echelles` | compare les classements des échelles d'accord (résultat : docs/COMPARAISON_ECHELLES.md) |

## Structure du dépôt

```
content/     contenu (JSON) : themes, candidats, cartes, lexique, sources/, indicateurs/, questions/ — voir content/README.md
src/         application React : screens/, components/, engine/ (score), content/ (schémas zod), state/
scripts/     validation du contenu, rapports, génération des icônes (generer-icones.ts)
public/      icônes de la PWA (générées localement)
docs/        cadrage, guide de codage, vérification, rapports de phase
.github/     workflow de déploiement GitHub Pages
```

## Documentation

- [docs/CAHIER_DES_CHARGES.md](docs/CAHIER_DES_CHARGES.md) : principes et périmètre
- [docs/CADRAGE.md](docs/CADRAGE.md) : choix des thèmes et des questions
- [docs/GUIDE_CODAGE.md](docs/GUIDE_CODAGE.md) : comment coder une position sur l'échelle -2 à +2
- [docs/VERIFICATION.md](docs/VERIFICATION.md) : vérification indépendante des sources
- [docs/COMPARAISON_ECHELLES.md](docs/COMPARAISON_ECHELLES.md) : comparaison des échelles d'accord
- Rapports : [lot 1](docs/LOT1_RAPPORT.md), [lot 2](docs/LOT2_RAPPORT.md), [phase 3](docs/PHASE3_RAPPORT.md),
  [registre des candidats](docs/REGISTRE_CANDIDATS.md)
- [CONTRIBUTING.md](CONTRIBUTING.md) : signaler une erreur, proposer une correction

## Déploiement

L'app est statique (`dist/`, chemins relatifs) : elle fonctionne à la racine d'un domaine comme dans un sous-dossier.
Rien n'est déployé automatiquement tant que le dépôt n'est pas publié.

- **GitHub Pages** : [.github/workflows/deploy.yml](.github/workflows/deploy.yml) lance `npm ci`, `npm test`,
  `npm run build` (qui valide strictement le contenu) puis publie `dist/`. Une fois le dépôt créé : Settings, Pages,
  Source « GitHub Actions », puis push sur `main`.
- **Netlify ou Vercel** : importer le dépôt ; commande de build `npm run build`, dossier de publication `dist`.
  Aucune variable d'environnement, aucune redirection nécessaire (routage par `#`).

## Licences

- Code : [MIT](LICENSE).
- Contenu (`content/`) : [CC BY-SA 4.0](content/LICENSE). Les sources citées restent à leurs auteurs.
