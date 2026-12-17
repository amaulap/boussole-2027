# Phase 3 — Thème « Finances publiques » : bilan de consolidation

Date : 2026-12-17. Périmètre : `content/questions/finances_*.json`, `content/indicateurs/finances_*.json`,
`content/sources/finances.json`, `content/sources/positions_finances_*.json`, `docs/a_telecharger/finances.md`.

`npm run validate-content` : **0 erreur** sur le thème. Restent des avertissements attendus : positions « à vérifier »,
`arbitrage_avec` vers des questions d'autres thèmes pas encore rédigées, et 3 sources de contexte non citées
(`fin_an_dossier_plf2027`, `fin_senat_essentiel_lf2026`, `fin_service_public_cvae_2030`, gardées pour les mises à jour).

## 1. Questions

| id | Intitulé | Indicateurs | Mini-jeu | Consensus | Coût estimé | Arguments |
|---|---|---|---|---|---|---|
| `finances_deficit_3pct` | Faut-il ramener le déficit public sous 3 % du PIB d'ici la fin du prochain quinquennat ? | solde public, dette publique, charge d'intérêts (projection) | dette 2025 | partiel | null | 3 / 3 |
| `finances_depense_publique` | Faut-il baisser le niveau global de la dépense publique (en part du PIB) ? | dépense publique, prélèvements obligatoires, référence budget de l'État | dépense 2025 | non applicable | null | 3 / 3 |
| `finances_impot_hauts_patrimoines` | Faut-il instaurer un impôt minimum sur les plus grands patrimoines ? | part du patrimoine des 10 % les mieux dotés | patrimoine top 10 % (2024) | divisé | null | 3 / 3 |
| `finances_impots_production` | Faut-il poursuivre la baisse des impôts de production pesant sur les entreprises ? | impôts de production (D29) en % du PIB | — | partiel | null | 2 / 2 |
| `finances_effectifs_fp` | Faut-il réduire les effectifs de la fonction publique ? | effectifs des trois versants, rémunération publique en % du PIB | effectifs 2024 | non applicable | null | 2 / 2 |

Aucun `cout_estime` : aucun organisme officiel ne chiffre les mesures telles que formulées (voir § 5).

## 2. Indicateurs (10)

| id | Unité | Nature | Source principale |
|---|---|---|---|
| `finances_solde_public_pib` | % du PIB | fait | Insee Première n° 2106 ; Eurostat (comparaisons UE 2025) |
| `finances_dette_publique_pib` | % du PIB | fait | Insee Première n° 2106 ; Eurostat |
| `finances_charge_interets_apu` | Md€ | projection | Rapport général AN sur le PLF 2027, tome I |
| `finances_depense_publique_pib` | % du PIB | fait | Insee Première n° 2106 ; Eurostat |
| `finances_prelevements_obligatoires_pib` | % du PIB | fait | Insee Première n° 2106 ; Cour des comptes (juin 2026) |
| `finances_part_patrimoine_top10` | % | fait | Insee, répartition du patrimoine (enquêtes Histoire de vie et Patrimoine) |
| `finances_impots_production_pib` | % du PIB | fait | Eurostat (D29) ; IPP rapport n° 60 |
| `finances_effectifs_fonction_publique` | milliers de personnes | fait | Insee, effectifs de la fonction publique |
| `finances_remuneration_publique_pib` | % du PIB | fait | Eurostat (D1, S13) |
| `finances_reference_budget_etat` (`role: reference_budget_etat`) | Md€/an | fait | Rapport général AN sur le PLF 2027, tome I (exécution 2025, LFI 2026) |

## 3. Sources principales

- Insee Première n° 2106 (29/05/2026), comptes des administrations publiques 2025.
- Eurostat, API (gov_10a_main, gov_10dd_edpt1, gov_10a_taxag).
- Assemblée nationale : rapport général sur le PLF 2027 (tome I) ; scrutins n° 8859 (impôt plancher, 16/10/2026),
  n° 5065 (CVAE, 15/01/2026) et n° 9473 (taux de CVAE, 02/11/2026) ; amendement I-2566.
- Cour des comptes, situation et perspectives des finances publiques (juin 2026, copie vie-publique.fr).
- Sénat, rapport n° 689 ; CAE (Focus 118, note 53) ; IPP (rapport n° 60) ; OFCE (avril 2026).
- Programmes 2027 des candidats (sites de campagne) et documents des partis : voir `content/sources/positions_finances_*.json`.

## 4. Positions (promesses ; votes entre parenthèses)

✔ = vérifiée. Les votes sont des positions passées, affichées à part ; ils ne servent au score qu'à défaut de promesse vérifiée.

| Entité | Déficit < 3 % | Baisse dépense | Impôt min. patrimoines | Baisse impôts prod. | Réduire effectifs FP |
|---|---|---|---|---|---|
| Rassemblement national | à vérifier | +2 ✔ | à vérifier (vote -2) | +2 ✔ (vote +2) | +1 ✔ |
| Renaissance | +2 ✔ | +1 ✔ | -1 ✔ (vote -2) | +2 ✔ (vote +2) | +2 ✔ |
| La France insoumise | -1 ✔ | -2 ✔ | +2 ✔ (vote +2) | -1 ✔ (vote -2) | -2 ✔ |
| Parti socialiste | à vérifier | à vérifier | +2 ✔ (vote +2) | — (vote -2) | -2 ✔ |
| Les Républicains | +2 ✔ | +2 ✔ | non positionné (vote -2) | +2 ✔ (vote +2) | +2 ✔ |
| Les Écologistes | à vérifier | -1 ✔ | +2 ✔ (vote +2) | — (vote -2) | -2 ✔ |
| Mouvement démocrate (MoDem) | à vérifier | +1 ✔ | à vérifier (vote -2) | — (vote +2) | non positionné |
| Horizons | +2 ✔ | +2 ✔ | -1 ✔ (vote -2) | +2 ✔ (vote +2) | +2 ✔ |
| Parti communiste français | à vérifier | non positionné | à vérifier (vote +2) | — (vote -2) | -2 ✔ |
| Union des droites pour la République | non positionné | à vérifier | non positionné (vote -2) | +2 ✔ | non positionné |
| Marine Le Pen | à vérifier | +2 ✔ | à vérifier | +2 ✔ | +1 ✔ |
| Jean-Luc Mélenchon | -1 ✔ | -2 ✔ | +2 ✔ | -1 ✔ | -2 ✔ |
| Raphaël Glucksmann | non positionné | à vérifier | à vérifier | non positionné | non positionné |
| Gabriel Attal | +2 ✔ | +1 ✔ | -1 ✔ | +2 ✔ | +2 ✔ |
| Édouard Philippe | +2 ✔ | +2 ✔ | -1 ✔ | +2 ✔ | +2 ✔ |
| Bruno Retailleau | +2 ✔ | +2 ✔ | non positionné | +2 ✔ | +2 ✔ |
| Fabien Roussel | non positionné | à vérifier | non positionné | -2 ✔ | -2 ✔ |
| Nathalie Arthaud | à vérifier | à vérifier | non positionné | à vérifier | -2 ✔ |
| Anasse Kazib | à vérifier | -2 ✔ | non positionné | non positionné | non positionné |
| Delphine Batho | non positionné | non positionné | +2 ✔ | non positionné | non positionné |
| Antoine Mikolajczak | non positionné | +1 ✔ | +1 ✔ | non positionné | non positionné |
| Clara Egger | non positionné | non positionné | non positionné | non positionné | non positionné |
| Juan Branco | +1 ✔ | +2 ✔ | +1 ✔ | à vérifier | non positionné |
| Natacha Polony | non positionné | non positionné | à vérifier | à vérifier | non positionné |
| Dominique de Villepin | +2 ✔ | non positionné | +1 ✔ | +2 ✔ | 0 ✔ |
| David Lisnard | non positionné | +2 ✔ | non positionné | +2 ✔ | +2 ✔ |
| Nicolas Dupont-Aignan | +2 ✔ | +1 ✔ | non positionné | +2 ✔ | non positionné |
| Florian Philippot | à vérifier | +1 ✔ | non positionné | non positionné | non positionné |
| Éric Zemmour | non positionné | +2 ✔ | -2 ✔ | à vérifier | à vérifier |

Bilan des promesses (entités × questions) : 75 vérifiées, 25 à vérifier, 41 non positionnées, plus 19 votes vérifiés
(10 sur l'impôt plancher, 9 sur la CVAE).

## 5. Ce qui a été fait pendant la consolidation

1. **Validation** : aucune erreur propre au thème avant comme après (les erreurs « aucune position » ont disparu après l'étape Positions).
2. **Doublons de sources fusionnés** (même URL, ids différents, tous dans le périmètre). Notes réunies, références mises à jour :
   - `pos_def3_philippe_comptes_publics` ← `pos_effp_philippe_finances_publiques`, `pos_fdp_philippe_comptes_publics`
   - `pos_def3_presse_lcp_villepin` ← `pos_effp_presse_lcp_villepin`, `pos_iprod_presse_lcp_villepin`
   - `pos_fdp_horizons_organisation` ← `pos_effp_horizons_organisation`
   - `pos_fdp_dlf_economie_finances` ← `pos_def3_dupont_aignan_economie`, `pos_iprod_nda_economie_travail`
   - `pos_def3_attal_deficit_3pct` ← `pos_fdp_attal_deficit_3pct`
   - `pos_fdp_branco_la_voie_pdf` ← `pos_def3_branco_projet_pdf`
   - `pos_def3_modem_dossier_budget_2027` ← `pos_fdp_modem_dossier_budget_2027`
   - `pos_fdp_philippot_projet_pdf` ← `pos_def3_philippot_projet_pdf`

   Les ids gardés sont ceux que des questions « justice » citent déjà : aucune référence extérieure n'est cassée.
3. **Règle homogène « parti ← programme de son dirigeant »** (décision à valider, voir § 6). Deux agents avaient déjà
   tiré la position d'un parti du programme de son dirigeant (Renaissance, LR sur le déficit ; RN sur la dépense),
   d'autres l'avaient refusé pour la même situation. J'ai appliqué la même règle partout où le lien est établi par
   une page officielle lue aujourd'hui : G. Attal « Secrétaire général » (parti-renaissance.fr/le-parti),
   É. Philippe « Président » (horizonsleparti.fr/organisation), B. Retailleau « Président des Républicains »
   (republicains.fr, 26/08/2026). Le parti reçoit exactement la même proposition que son candidat. Changements :
   - Horizons, déficit : à vérifier → +2 ✔ (programme Philippe : « sous 2,5 % »).
   - Renaissance et Horizons, effectifs : +2 à vérifier → +2 ✔.
   - LR, effectifs : +1 (entretien d'août 2025) → +2 ✔ (programme Retailleau du 12/11/2026, plus récent ; l'ancienne
     position reste citée dans les sources).
   - Renaissance et Horizons, impôt plancher : non positionné → -1 ✔ (« aucun impôt n'augmente » / « aucun nouvel impôt »).
   - Renaissance, Horizons, LR, impôts de production : promesse ajoutée, +2 ✔ (les votes +2 restent).
4. **Dates harmonisées** (impôt plancher) : É. Philippe 2026-11-30 → 2026-11-18 (date affichée sur la page citée) ;
   A. Mikolajczak 2026-11-18 → 2026-11-22 (date de la source, comme sur la question dépense) ; D. de Villepin
   2026-12-17 → 2026-11-20 (date de publication du programme, source LCP ajoutée, comme sur les autres questions).
   L'amendement I-2566 est ajouté aux sources des votes sur l'impôt plancher.
5. **`arbitrage_avec`** : réciproques à l'intérieur du thème (déficit ↔ dépense, impôt plancher, impôts de production ;
   dépense ↔ effectifs). `finances_effectifs_fp` cite `justice_places_prison`, qui ne la cite pas (hors périmètre).
6. **Contrôle par échantillon** (pages et fichiers retéléchargés aujourd'hui, texte comparé) — tout correspond :
   - Chiffres : déficit 2025 5,1 % et dette 115,7 % (Insee Première 2106) ; dépense 2025 57,3 % (Insee et Eurostat) ;
     dépense 2025 DE 50,1 / IT 51,1 / ES 45,3 (Eurostat) ; dette 2025 DE 62,8 / IT 136,7 / ES 100,5 (Eurostat) ;
     D29 2025 FR 4,4 / DE 0,9 / IT 2,8 / ES 1,5 (Eurostat) ; effectifs 2024 5 878,2 milliers (Insee) ; part des 10 %
     les mieux dotés 47,9 % début 2024 (Insee) ; dépenses nettes 441 194 et 452 716 M€, charge d'intérêts 2027
     91,2 Md€ (rapport AN PLF 2027).
   - Positions : É. Philippe (déficit, effectifs, « aucun nouvel impôt », date du 18/11/2026) ; G. Attal (déficit,
     150 Md€, « refroidissement ») ; A. Mikolajczak (ISF et 0,3 %) ; D. de Villepin (ISF, barème proche de 2016) ;
     É. Zemmour (« Dépenser moins pour taxer moins », fin de l'impôt sur la fortune) ; B. Retailleau (400 000 départs non
     remplacés, mis à jour le 12/11/2026) ; LR (entretien du 26/08/2026) ; scrutin n° 8859 (35 pour / 70 contre ; RN 37
     contre, EPR 12 contre, LFI 16 pour, SOC 8 pour, DR 5 contre, ECOS 8 pour, DEM 6 contre, HOR 3 contre).
   - Écarts trouvés : seulement les dates citées au point 4. Aucun chiffre ni aucune valeur de position faux.

## 6. Décisions à valider par l'utilisateur

- **Règle « parti ← programme de son dirigeant »** (§ 5.3). Si tu préfères l'inverse, il faut repasser en
  `a_verifier` les positions de Renaissance, Horizons et LR tirées des programmes, et aussi celles du RN (dépense,
  effectifs) et de LR et Renaissance (déficit), déjà codées ainsi avant la consolidation.
- **Votes peu représentatifs** : scrutin n° 8859 (105 votants sur 574 ; Horizons 3, UDR 2, GDR 2) ; scrutin n° 5065
  (Horizons 2, DEM 5). Le guide les admet (majorité des votants), mais la représentativité est faible.
- **PCF via le groupe GDR** (impôt plancher : 2 votants « pour », dont l'appartenance au PCF n'est pas vérifiée).
- **Codages à la limite** : LFI -1 sur le déficit (suspension des règles, pas un refus explicite) ; Attal +1 contre
  Philippe +2 sur la dépense ; ISF rétabli codé +1 (Villepin, Branco, Mikolajczak) ; Zemmour -2 sur l'impôt plancher ;
  Kazib -2 sur la dépense ; Villepin 0 sur les effectifs (« stabiliser strictement »).
- **Doublon volontaire** : `pos_effp_nfp_contrat_2024` (type declaration) et `reg_prog_nfp_legislatives_2024`
  (type programme) pointent vers le même PDF ; le guide (§ 1.4) demande de coder un programme d'une élection
  passée comme déclaration. À trancher : retyper la source du registre (hors périmètre) et supprimer le doublon.
- **Doublons avec le thème justice** (hors de mon périmètre, laissés tels quels pour ne rien casser pendant que
  l'autre agent travaille) : `pos_iprod_polony_mesures` / `pos_pp_polony_mesures` ;
  `pos_fdp_philippot_projet_pdf` / `pos_pp_philippot_projet_pdf` ; `pos_effp_lfi_aec_justice` /
  `pos_prison_melenchon_aec_ch2`. À fusionner lors de l'intégration finale.

## 7. Ce qui reste à vérifier

- **Actualité** : adoption définitive du PLF 2027 et résultat des motions de censure (non publiés au 17/12/2026).
  Les contextes des questions devront être relus après le 18/12.
- **Positions à vérifier (25)** : RN et M. Le Pen (déficit, impôt plancher) ; PS (déficit, dépense) ; Écologistes,
  MoDem, PCF (déficit) ; MoDem et PCF (impôt plancher) ; UDR (dépense) ; Glucksmann (dépense, impôt plancher) ;
  Roussel (dépense) ; Arthaud (déficit, dépense, impôts de production) ; Kazib et Philippot (déficit) ; Branco,
  Polony, Zemmour (impôts de production) ; Polony (impôt plancher) ; Zemmour (effectifs).
- **Candidats peu couverts** : Glucksmann, Egger, Batho, Polony, Kazib (programmes publiés partiels ou muets sur
  les finances publiques).
- **Indicateurs** : rupture de série des effectifs depuis 2020 (valeurs non révisées retenues, révisées en note) ;
  charge d'intérêts 2025 65,7 (AN, Cour) contre 64,7 Md€ (Insee, hors correction Sifim) ; pas de comparaison OCDE de
  l'emploi public (page bloquée) ; indicateur de référence = LFI 2026 (montant voté, pas exécuté).
- **Arguments** : le n° 3 « contre » du déficit (investissement par la dette) reste un argument de valeur sans chiffre ;
  l'argument « contre » des impôts de production (report sur la TVA) est classé valeur ; le calcul « 2,81 millions
  sur 5,88 » (effectifs) est annoncé comme calcul dans le texte. À relire en phase 4 (neutralité, premier argument).
- **Coûts estimés** : tous à `null` (CAE Focus 124 inaccessible ; fiche France Stratégie non ouverte).

## 8. Fichiers à télécharger par l'utilisateur

Liste complète : `docs/a_telecharger/finances.md` (15 entrées) et `docs/a_telecharger/positions_finances_*.md`.
Les plus utiles :

1. budget.gouv.fr, chiffres clés LFI 2026, et Légifrance, loi n° 2026-103 (référence budgétaire, article 11 CVAE).
2. Dossier PLF 2027 à l'Assemblée, à relire après le 18/12/2026.
3. Tribune de M. Le Pen (L'Opinion, 01/10/2026) et conférence du 06/10/2026 (déficit, impôt plancher).
4. Contre-budget 2027 du PS (16/09/2026).
5. Livrets suivants de R. Glucksmann ; programmes UDR et Écologistes.
6. CAE Focus 124 (rendement d'un impôt de 2 % au-delà de 100 M€) ; note IPP n° 92 ; avis HCFP-2026-5.
7. OCDE, Government at a Glance 2025, emploi public (comparaison pour les effectifs).
8. Programme 2022 d'É. Zemmour (archive en images) et article de La Gazette des communes (effectifs).
