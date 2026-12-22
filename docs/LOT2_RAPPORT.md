# Lot 2 (phase 4) : rapport d'intégration du 2026-12-22

Le lot 2 a rempli des cases vides, relu des valeurs et ajouté 5 partis au registre. Huit groupes de recherche ont
proposé des positions, chacune contre-vérifiée par un vérificateur indépendant. L'intégration applique les verdicts :
`confirme` → intégré, `a_corriger` → intégré avec la correction (ou en `a_verifier` si la correction n'est pas
sourcée), `rejete` → non intégré (aucun rejet dans ce lot).

Archives : `docs/lot2/justifications_staging.json` (145 propositions, avec avant, justification, extrait et verdict),
`docs/lot2/registre_petits_partis.json` (preuves des liens candidat–parti), `docs/lot2/journal_integration.json`
(journal ligne à ligne). Le dossier `staging/` est supprimé.

Contrôles, tous verts : `npm run appliquer-via-parti` (idempotent au 2e passage), `validate-content:strict`
(0 erreur, 124 avertissements, surtout des `arbitrage_avec` vers des questions non rédigées et des pistes
`a_verifier`), `npx tsc -b`, `npm test` (297 tests), `npm run build`, `npm run check-sources`,
`npm run compare-echelles` (`docs/COMPARAISON_ECHELLES.md` régénéré).

## 1. Totaux (promesses seulement, les votes sont à part)

| | Avant (30 entités) | Après (35 entités) |
|---|---|---|
| `verifie` (dont `via_parti`) | 237 (9) | 313 (14) |
| `a_verifier` | 68 | 72 |
| `non_positionne` | 157 | 158 |

Les 5 nouveaux partis comptent pour 80 cases (30 `verifie`, 14 `a_verifier`, 36 `non_positionne`). Sur les 30
entités existantes : +46 `verifie`, −10 `a_verifier`, −35 `non_positionne`.

### Par entité : `verifie` (dont via_parti) / `a_verifier` / `non_positionne`

| Entité | Avant | Après |
|---|---|---|
| Rassemblement national | 12 (0) / 3 / 0 | 15 (0) / 1 / 0 |
| Renaissance | 14 (0) / 1 / 0 | 14 (0) / 1 / 0 |
| La France insoumise | 14 (0) / 1 / 0 | 14 (0) / 1 / 0 |
| Parti socialiste | 8 (0) / 4 / 1 | 11 (0) / 1 / 1 |
| Les Républicains | 11 (0) / 2 / 2 | 12 (0) / 3 / 0 |
| Les Écologistes | 9 (0) / 4 / 1 | 11 (0) / 3 / 0 |
| MoDem | 4 (0) / 3 / 6 | 4 (0) / 4 / 5 |
| Horizons | 13 (0) / 1 / 1 | 14 (0) / 1 / 0 |
| PCF | 4 (0) / 4 / 6 | 7 (0) / 3 / 4 |
| UDR | 4 (0) / 2 / 8 | 7 (0) / 1 / 6 |
| Place publique | 6 (0) / 5 / 5 | 7 (0) / 4 / 5 |
| **Génération Écologie** (nouveau) | — | 3 (0) / 2 / 11 |
| **Lutte ouvrière** (nouveau) | — | 2 (0) / 5 / 9 |
| **Équinoxe** (nouveau) | — | 5 (0) / 2 / 9 |
| **Nouvelle Énergie** (nouveau) | — | 9 (0) / 3 / 4 |
| **Reconquête** (nouveau) | — | 11 (0) / 2 / 3 |
| Marine Le Pen | 12 (3) / 4 / 0 | 16 (4) / 0 / 0 |
| Jean-Luc Mélenchon | 14 (2) / 2 / 0 | 14 (2) / 2 / 0 |
| Raphaël Glucksmann | 6 (0) / 5 / 4 | 7 (0) / 4 / 4 |
| Gabriel Attal | 14 (1) / 1 / 1 | 14 (1) / 1 / 1 |
| Édouard Philippe | 13 (1) / 1 / 2 | 14 (1) / 1 / 1 |
| Bruno Retailleau | 12 (1) / 2 / 2 | 13 (1) / 3 / 0 |
| Fabien Roussel | 6 (1) / 2 / 8 | 8 (2) / 2 / 6 |
| Nathalie Arthaud | 2 (0) / 3 / 11 | 3 (0) / 2 / 11 |
| Anasse Kazib | 2 (0) / 1 / 13 | 5 (0) / 1 / 10 |
| Delphine Batho | 1 (0) / 1 / 14 | 3 (2) / 1 / 12 |
| Antoine Mikolajczak | 3 (0) / 0 / 13 | 7 (1) / 0 / 9 |
| Clara Egger | 0 (0) / 0 / 16 | 0 (0) / 0 / 16 |
| Juan Branco | 5 (0) / 5 / 6 | 5 (0) / 5 / 6 |
| Natacha Polony | 2 (0) / 4 / 10 | 6 (0) / 3 / 7 |
| Dominique de Villepin | 8 (0) / 2 / 6 | 8 (0) / 2 / 6 |
| David Lisnard | 8 (0) / 2 / 6 | 11 (0) / 2 / 3 |
| Nicolas Dupont-Aignan | 12 (0) / 0 / 4 | 13 (0) / 1 / 2 |
| Florian Philippot | 9 (0) / 1 / 6 | 9 (0) / 3 / 4 |
| Éric Zemmour | 9 (0) / 2 / 5 | 11 (0) / 2 / 3 |

Le RN n'avait pas de promesse sur les alternatives à l'incarcération (seulement un vote) : elle est ajoutée (−1).

## 2. Nouveaux partis et rattachements

| Parti | Candidat rattaché (`parti_id`) | Lien prouvé |
|---|---|---|
| `parti_generation_ecologie` | Delphine Batho | coordinatrice nationale depuis 2018, investie le 06/06/2026 |
| `parti_lutte_ouvriere` | Nathalie Arthaud | porte-parole nationale (LO n'a pas de président) et candidate |
| `parti_equinoxe` | Antoine Mikolajczak | candidat investi par les adhérents (la présidente est Alexia de Montgolfier) |
| `parti_nouvelle_energie` | David Lisnard | président du parti |
| `parti_reconquete` | Éric Zemmour | « Président et fondateur » (dossier de presse officiel de mai 2024) |

Pas de `groupe_an` pour ces partis. Copies `via_parti` créées après intégration (5) : Batho ← Génération Écologie
(taxe carbone +1, déficit −1), Mikolajczak ← Équinoxe (impôts de production +1), Le Pen ← RN (alternatives à
l'incarcération −1), Roussel ← PCF (vidéosurveillance algorithmique −1).

## 3. Valeurs relues et modifiées (groupe relecture_valeurs)

29 valeurs relues sur la page citée, 8 abaissées, 21 confirmées. Les 8 modifications sont confirmées par le
vérificateur (une avec correction de date).

| Question | Entité | Avant → après |
|---|---|---|
| Marché européen | Marine Le Pen | +2 → +1 (« renégociera avec nos partenaires » : conditionnel) |
| Marché européen | PS | +2 → +1 (le texte ne cite pas le marché européen) ; date alignée sur la source : 2026-08-11 |
| Éolien terrestre | Les Écologistes | +2 → +1 (filière citée dans une liste) |
| Thermique 2035 | LFI, Mélenchon | +2 → +1 (plan industriel 2032, 2035 en conséquence) ; vote PE de LFI inchangé (+2) |
| Nouveaux réacteurs | Philippot | +2 → +1 (« nucléaire de nouvelle génération », sans réacteurs) |
| Taxe carbone | Kazib | −2 → −1 (mention incidente) |
| Dépense publique | Les Écologistes | −2 → −1 (coupes visées, pas le niveau global) |

## 4. Verdicts de contre-vérification

| Groupe | Propositions | Confirmées | À corriger | Rejetées |
|---|---|---|---|---|
| gauche_radicale | 4 | 3 | 1 | 0 |
| gauche_socialiste_eco | 9 | 7 | 2 | 0 |
| centre | 3 | 3 | 0 | 0 |
| droite | 12 | 11 | 1 | 0 |
| droite_nationale | 17 | 13 | 4 | 0 |
| autres_candidats | 12 | 10 | 2 | 0 |
| petits_partis | 80 | 79 | 1 | 0 |
| relecture_valeurs | 8 | 7 | 1 | 0 |

Corrections appliquées (12) :
- **Passées en `a_verifier`** (valeur `null`, sources conservées comme pistes) : Arthaud déficit, UDR vidéosurveillance
  algorithmique (prolongation d'expérimentation), RN déficit (engagement personnel de Mme Le Pen, qui ne dirige pas le
  RN), Philippot effectifs et impôt sur les hauts patrimoines, PS dépense publique, Écologistes déficit.
- **Valeur abaissée** : PCF vidéosurveillance algorithmique −2 → −1 (proposition reformulée : reconduction et
  pérennisation d'une expérimentation), Reconquête alternatives à l'incarcération −2 → −1, Arthaud dépense publique
  −2 → −1.
- **Maintenues avec contexte ajouté** : RN impôt sur les hauts patrimoines −2 (note de source : Mme Le Pen parle comme
  présidente du groupe RN, à la presse, le 28/10/2025).
- **Dates** : PS marché européen → 2026-08-11 ; brochure de LO non datée → 2026-07-06 (création du PDF), appliquée
  aussi aux positions existantes d'Arthaud et de LO sur les effectifs (même source).

Retouches de forme sur des verdicts « confirme » : proposition UDR déficit reformulée (« Affecter 100 milliards… »),
proposition Le Pen déficit limitée à la partie citée (3 % en 2030 ; le 2,5 % en 2032 est du texte de journaliste),
notes de sources mises à jour (`pos_canna_an_amdt306_ripost` désormais utilisée, amendement Dupont-Aignan daté de
2023, programme Roussel = programme du PCF, oratrice GDR rattachée au PCF).

Autres décisions d'intégration :
- **Vote PCF du scrutin 8859 retiré** (impôt sur les hauts patrimoines, `a_verifier` +2) : seuls deux députés GDR,
  non rattachés au PCF, ont voté pour. Retrait proposé par le rédacteur et jugé cohérent par le vérificateur.
- **Source `l2gauche_radicale_franceinfo_roussel_zucman` retypée `presse` → `declaration`** : le build refusait la
  position vérifiée de Roussel (+2) sans source primaire. L'article cite mot pour mot une déclaration datée du
  secrétaire national du PCF (GUIDE §1.3), comme les sources Brut et Brussels Signal du lot 2. À relire si l'on
  préfère une source primaire stricte ; sinon Roussel repasserait par `via_parti` (même valeur, celle du PCF).
- Aucune position `verifie` n'a été remplacée par une position moins sûre.

## 5. Ce qui reste vide

Promesses `non_positionne` par question (158 au total) : cannabis 19, thermique 2035 17, vidéosurveillance
algorithmique 16, mineurs 13, places de prison 13, éolien terrestre 12, effectifs de la fonction publique 10, peines
planchers 10, marché européen 9, alternatives à l'incarcération 9, impôts de production 8, nouveaux réacteurs 5,
dépense publique 5, taxe carbone 4, déficit 4, impôt sur les hauts patrimoines 4.

Entités les plus vides : Clara Egger (16/16, son programme renvoie ces sujets au référendum), Batho et Génération
Écologie (12 et 11), Arthaud et Lutte ouvrière (11 et 9), Kazib (10), Mikolajczak et Équinoxe (9 et 9).
Liste détaillée : `npm run check-sources`.

## 6. Points douteux à relire

- **Sources anciennes** : Génération Écologie taxe carbone (communiqués de 2018), Kazib (programme 2022), Zemmour et
  Reconquête sur l'énergie (programme des européennes 2024), Dupont-Aignan vidéosurveillance (mars 2023), UDR (livret
  d'avril 2025), PS déficit (déclaration d'août 2025, cible 3 % portée par le titre d'une section de presse).
- **Valeurs défendables autrement** (le guide impose la plus modérée) : Glucksmann et Place publique impôt sur les
  hauts patrimoines +1 (contribution exceptionnelle d'une année, pas un impôt annuel), PCF et Roussel impôt minimum +2
  (une seule déclaration de 2025), Reconquête dépense +2 et éolien −2, Équinoxe impôt +1, Nouvelle Énergie et UDR
  déficit +1, Polony dépense −1, Philippe et Horizons taxe carbone −1 (« aucun nouvel impôt » + « Non » à « va-t-il
  augmenter les impôts ? »), Retailleau et LR impôt −1 (engagement général), Lisnard impôt −1 (discours indirect).
- **Dates non affichées** : PCF nouveaux réacteurs (2026-11-30 reprise de Roussel), pages Équinoxe, Nouvelle Énergie
  et Reconquête (date de dernière modification ou de lecture), Lisnard déficit (plan du site).
- **Rattachements** : Reconquête–Zemmour repose sur un document de 2024 ; Mikolajczak n'est pas le dirigeant
  d'Équinoxe (la règle « programme du dirigeant » ne s'applique donc pas dans ce sens, seule la copie `via_parti`).
- **Le Pen déficit** : seule source mot pour mot, une citation traduite en anglais (Brussels Signal).
- **Sources devenues inutilisées** : quelques pistes presse des anciennes positions `a_verifier` remplacées (ex.
  `pos_def3_presse_brusselssignal_lepen`, `pos_ihp_presse_franceinfo_rn_zucman_2025`) restent au registre
  (avertissement « source non utilisée »).
- **Batho, nouveaux réacteurs** : promesse `non_positionne` et vote −2 coexistent ; c'est permis (une promesse et un
  vote), pas un doublon.
