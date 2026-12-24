# Contenu de Boussole 2027

Tout le contenu de l'app (thèmes, questions, chiffres, sources, positions) vit dans ce dossier, **séparé du code**.
Il est validé par les schémas zod de `src/content/schemas.ts` et par `validateBundle` :

```bash
npm run validate-content          # lancé automatiquement avant chaque build : 0 erreur exigée
npm run validate-content:strict   # refuse en plus tout contenu FACTICE (à utiliser dès la phase 3)
npm run check-sources             # rapport : positions anciennes ou à vérifier, sources anciennes, contenu factice
npm run compare-echelles          # compare les classements des échelles d'accord linéaire / camp → docs/COMPARAISON_ECHELLES.md
npm run appliquer-via-parti       # copie la promesse vérifiée du parti vers son candidat silencieux (via_parti) ; idempotent
```

Licence du contenu : CC BY-SA (le code est sous MIT).

> **État actuel (version 2, 2026-12-24) : 3 thèmes rédigés** (finances, énergie, justice ;
> 16 questions, 49 indicateurs, 250 cartes, 35 candidats/partis, dont Place publique ajouté au lot 1 et Génération Écologie,
> Lutte ouvrière, Équinoxe, Nouvelle Énergie et Reconquête ajoutés au lot 2). Le contenu FACTICE de la phase 2 vit dans
> `src/test/fixtures/content-factice/` et ne sert qu'aux tests de l'UI (via `src/test/contenuFactice.ts`). Le contenu
> réel est désormais validé en **mode strict** partout : `npm run build` (prebuild), `npm test` (`content.test.ts`)
> et `npm run validate-content:strict` exigent 0 erreur et aucun contenu factice. Bilans : `docs/PHASE3_RAPPORT.md`, `docs/LOT1_RAPPORT.md`, `docs/LOT2_RAPPORT.md`, `docs/VERIFICATION.md` (vérification indépendante de la phase 4).

---

## 1. Règle « zéro invention » (non négociable)

- **Aucun chiffre sans source.** Un indicateur a une valeur, une unité, une période, au moins une source
  (organisme, titre, URL, date de consultation).
- **Aucune position de candidat ou de parti sans source primaire** : programme officiel, déclaration publique datée,
  vote au Parlement. Une position `verifie` doit avoir une valeur, une source, une date, une origine
  (`programme` | `declaration` | `vote`) et une proposition anonymisée. Le build vérifie le **type** des sources :
  au moins une source de type `programme`, `declaration` ou `vote_parlementaire`, et une source du type de l'origine
  (`programme` → `programme`, `declaration` → `declaration`, `vote` → `vote_parlementaire`). La presse ou une étude
  peut venir en complément, jamais seule.
- **Un chiffre ne repose jamais sur la seule presse** : un indicateur, une comparaison européenne ou un coût estimé
  dont toutes les sources sont de type `presse` est refusé.
- **Si une source est introuvable**, on n'invente pas : statut `a_verifier` (piste non confirmée, exclue du score)
  ou `non_positionne` (valeur `null`).
- Les arguments sont étiquetés `fait` (mesuré, sourcé), `projection` (prévision d'un organisme, sourcée) ou
  `valeur` (choix moral ou politique, sans bonne réponse ; seul cas où la source est facultative).
- Un indicateur de nature `projection` doit exposer ses `hypotheses`.
- Un consensus d'experts `fort` | `partiel` | `divise` doit être sourcé (`consensus_source_ids`).
- Un `cout_estime` doit être sourcé.
- Les chiffres ne sont **jamais** écrits en dur dans le code de l'app : s'il manque une donnée de référence,
  l'interface affiche « donnée non disponible ».
- **Décisions de codage du 2026-12-22** (détail : `docs/GUIDE_CODAGE.md` §4) : le programme 2027 du dirigeant d'un
  parti vaut programme du parti ; l'intervention de l'orateur désigné d'un groupe parlementaire vaut déclaration du
  parti qui structure ce groupe, à condition que le contexte soit cité (qui, quel groupe, quelle instance, quelle
  date) ; un candidat silencieux reçoit automatiquement la promesse vérifiée de **son** parti (`via_parti`).

## 2. Structure

```
content/
  themes.json             thèmes (id, titre, description, icone, ordre)
  candidats.json          candidats ET partis (type "candidat" | "parti")
  sources/<fichier>.json  registre des sources, réparti en plusieurs fichiers (ex. sources/registre.json)
  sources.json            (facultatif) fichier de sources supplémentaire, fusionné avec sources/*.json
  indicateurs/<id>.json   une série chiffrée par fichier (nom du fichier = id)
  cartes.json             cartes « question / réponse », partagées entre les questions (points et camps sourcés)
  lexique.json            mots expliqués au toucher
  questions/<id>.json     une question par fichier (nom du fichier = id), avec son `parcours` (paris, repères, jeu, débat)
```

Les identifiants sont en `snake_case` minuscule (`[a-z0-9_]+`). Les dates sont au format `AAAA-MM-JJ`.

### Registre des sources (plusieurs fichiers, un seul registre)

Chaque fichier `sources/*.json` (et `sources.json` s'il existe) contient un tableau de sources. Tous ces fichiers
forment **un seul registre logique** : un id de source doit être unique **tous fichiers confondus** (sinon erreur,
qui nomme les fichiers en cause), et toute source peut être citée depuis n'importe quelle question ou indicateur.
Répartir les sources par fichier évite les conflits quand plusieurs personnes rédigent en parallèle. Convention de
préfixes d'ids : `reg_` (registre des candidats et partis), `fin_` / `ene_` / `jus_` (thèmes), `pos_<question>_`
(positions d'une question). Réutiliser une source existante plutôt que la recréer.

### Conventions

| Champ | Convention |
|---|---|
| `valeur` d'une position | -2 (fortement contre la mesure telle que formulée) … +2 (fortement pour) ; `null` si non positionné |
| `via_parti` | `true` si la position est celle du parti, utilisée faute de promesse vérifiée du candidat (affichée comme telle après la révélation). **Uniquement le parti du candidat** (son `parti_id`), jamais un parti qui le soutient sans être le sien. Le parti doit avoir une position de même type avec **la même valeur, le même statut et exactement le même texte** `proposition_anonymisee` (sans ajout du type « (position du parti) ») : la phase à l'aveugle fusionne les deux et ne laisse rien deviner. **Ne pas l'écrire à la main** : `npm run appliquer-via-parti` crée, met à jour et retire ces copies (promesses seulement ; une piste `a_verifier` propre au candidat est conservée). Voir `docs/GUIDE_CODAGE.md` §4 |
| `origine` | `programme` / `declaration` = promesse ; `vote` = vote réel au Parlement. Par candidat et par question : **au plus une promesse et au plus un vote**. La promesse entre dans le score ; le vote est affiché à part comme position passée (il sert de position seulement s'il n'y a pas de promesse vérifiée) |
| `citation_courte` | 15 mots maximum |
| `proposition_anonymisee` | formulation neutre, **sans nom, ni parti, ni indice permettant d'identifier l'auteur**. Erreur si le texte contient (mot entier, casse ignorée) l'id, le nom ou le groupe d'un candidat ou d'un parti du registre ; avertissement s'il contient le mot « parti » |
| Arguments | au moins 2 « pour » et 2 « contre », même nombre et longueur comparable (avertissement au-delà d'un écart de 1,5×) |
| Ordre des arguments | dans `arguments_pour` et dans `arguments_contre`, **le premier argument est le plus fort** de son camp : c'est lui que l'avocat du diable affiche après une réponse (l'ordre d'affichage dans l'app reste aléatoire). À contrôler lors de la vérification indépendante (phase 4) |
| `role` (indicateur) | rôle particulier dans l'app ; un seul indicateur par rôle. `reference_budget_etat` = référence de l'enveloppe budgétaire |
| `arbitrage_avec` | ids d'autres questions en tension (détecteur de cohérence) ; une question encore non rédigée donne un avertissement |
| `comparaisons_ue[].pays` | code ISO alpha-2 (`DE`, `IT`…) ou `UE27` |
| `cout_estime.unite` | `Md€/an` pour pouvoir s'additionner dans l'enveloppe budgétaire |
| `date_maj` | date de dernière mise à jour de la fiche, visible dans l'app |
| `factice` | `true` uniquement pour le contenu de démonstration ; refusé par `--strict` |

### Indicateur de référence de l'enveloppe budgétaire

L'enveloppe budgétaire (cahier des charges §4.2) compare la somme des `cout_estime` soutenus par le joueur à un
ordre de grandeur du budget de l'État. Cet ordre de grandeur est un indicateur comme un autre, donc sourcé :

- l'app le retrouve par son champ **`"role": "reference_budget_etat"`** (un seul indicateur peut porter ce rôle),
  jamais par un id écrit dans le code ;
- aucun indicateur réel ne porte encore ce rôle (l'indicateur factice des tests est dans `src/test/fixtures/`) ;
- l'app utilise la valeur la plus récente de sa série et affiche sa source ;
- si aucun indicateur ne porte ce rôle, l'app affiche « donnée non disponible » (aucune valeur de repli dans le code) ;
- en phase 3, un indicateur réel (loi de finances) portera ce rôle : aucune modification du code n'est nécessaire.

### Statut des positions et score

Seules les positions `verifie` entrent dans le score par défaut. Pendant la phase à l'aveugle, les positions
`a_verifier` et `non_positionne` sont seulement comptées ; après la révélation, le détail par question indique
« position à vérifier » (avec ses sources éventuelles) ou « non positionné ». Les positions `a_verifier` sont listées
par `npm run check-sources`.

## 3. Ajouter une question

1. Vérifier que chaque source existe dans le registre (`sources/*.json`) ; sinon l'ajouter dans le fichier de son
   périmètre (organisme, titre, URL, date de consultation, type), avec un id unique tous fichiers confondus.
2. Ajouter les indicateurs utilisés dans `indicateurs/<id>.json`, chaque valeur recopiée de la source citée.
3. Créer `questions/<id>.json` (nom du fichier = id) avec :
   - `intitule` neutre (un partisan de chaque camp doit pouvoir l'accepter), une seule dimension ;
   - `contexte` neutre, 5 lignes maximum ;
   - `indicateurs`, et éventuellement `question_estimation` (son indicateur doit figurer dans la liste) ;
   - arguments pour / contre équilibrés, chacun dans sa version la plus forte, **le plus fort en premier** dans
     chaque camp (avocat du diable) ;
   - `consensus_experts` + `consensus_note` + `consensus_source_ids` ;
   - `cout_estime` (sourcé) ou `null` ; `arbitrage_avec` ;
   - une position par candidat et par parti du périmètre, **même ceux qui ne se sont pas positionnés**
     (`non_positionne`), avec le même niveau d'effort pour chacun (le build refuse une question où un candidat ou
     un parti du registre n'a aucune entrée) ; éventuellement, en plus, un vote réel (`origine: "vote"`) ;
   - `date_maj`.
4. Lancer `npm run validate-content` (0 erreur) puis `npm run check-sources`.
5. Faire relire la fiche par une personne qui ne l'a pas rédigée (chiffres = source, positions = source, équilibre,
   neutralité, premier argument de chaque camp = le plus fort).
