# Phase 3 — Thème « Justice & sécurité » : consolidation

Date : 2026-12-17. Toutes les sources ont été consultées ce jour (`date_consultation` = 2026-12-17).
`npm run validate-content` : **0 erreur** sur le thème. Restent 3 avertissements « source non utilisée »
(voir §6) et 18 avertissements « position à vérifier » (statut `a_verifier`, exclus du score).

## 1. Questions

| id | Intitulé | Arguments pour / contre | Consensus | Coût estimé | Arbitrage avec |
|---|---|---|---|---|---|
| `justice_places_prison` | Faut-il augmenter fortement le nombre de places de prison ? | 3 / 3 | partiel | null | `finances_deficit_3pct`, `justice_alternatives_incarceration` |
| `justice_alternatives_incarceration` | Faut-il privilégier les peines alternatives (bracelet électronique, travail d'intérêt général) à la prison pour les courtes peines ? | 3 / 3 | partiel | null | `justice_places_prison`, `justice_peines_planchers` |
| `justice_peines_planchers` | Faut-il instaurer des peines minimales de prison pour certains délits, que le juge ne pourrait écarter que par une décision spécialement motivée ? | 2 / 2 | partiel | null | `justice_alternatives_incarceration` |
| `justice_mineurs` | Faut-il réduire l'atténuation de peine liée à la minorité pour les 16-18 ans auteurs des faits les plus graves ? | 2 / 2 | non_applicable | null | — |
| `justice_videosurveillance_algo` | Faut-il autoriser de façon permanente l'analyse automatisée par algorithme des images des caméras installées dans l'espace public ? | 2 / 2 | partiel | null | — |
| `justice_cannabis` | Faut-il légaliser la vente de cannabis à usage récréatif aux adultes, sous contrôle de l'État ? | 2 / 2 | divisé | null | — |

Intitulés modifiés par rapport au CADRAGE (à valider) : peines planchers (« obligatoires » → dérogation motivée,
conforme au régime 2007-2014 et aux propositions actuelles), vidéo (description neutre, « de façon permanente »),
cannabis (ajout de « aux adultes »). Les arbitrages sont réciproques à l'intérieur du thème ; la réciproque
`finances_deficit_3pct` → `justice_places_prison` relève du thème finances.

## 2. Indicateurs (valeur la plus récente)

| id | Valeur | Source |
|---|---|---|
| `justice_prison_densite` | 144,3 % au 1/11/2026 | DAP/SSER, mesure de l'incarcération |
| `justice_prison_cout_journalier` 🎯 | 129,33 €/jour (2024) | Réponse ministérielle, QE n° 13927 (AN) |
| `justice_detenus_pour_100000_hab` | 117,47 (2024) ; DE 70,45, IT 107,72, ES 121,81, BE 106,46 | Eurostat crim_pris_cap |
| `justice_recidive_sortants_1an` 🎯 | 34,2 % (sortants 2020) | SSER, Infos rapides Justice n° 27 |
| `justice_part_peines_6mois_1an` | 27 % (2017) → 42 % (2024) | Cour des comptes, note de déc. 2026 |
| `justice_ddse_sous_ecrou` | 16 778 au 1/11/2026 | DAP/SSER |
| `justice_peine_moyenne_recidivistes_2007` 🎯 | 230 j (juillet 2007) → 430 j (août 2007) | IPP, note n° 105 |
| `justice_mineurs_mis_en_cause_juridictions` | 47 404 (2025) | Références statistiques Justice 2026 |
| `justice_mineurs_detenus` 🎯 | 811 au 1/11/2026 | DAP/SSER |
| `justice_vsa_fausses_alertes_gare_du_nord` 🎯 | 62 % (JO 2024) | Comité d'évaluation (janv. 2025) |
| `justice_cannabis_usage_annee_18_64` 🎯 | 10,8 % (2023) | OFDT, Tendances n° 164 |
| `justice_cannabis_usage_15_34_ue` | FR 21,8 % ; UE 15,4 % ; HU 3,4 % (2021) | OFDT, synthèse cannabis |

🎯 = indicateur de la question d'estimation.

## 3. Sources principales

Ministère de la Justice (DAP/SSER : mesure de l'incarcération au 1/11/2026, Infos rapides n° 27, RSJ 2026) ;
Cour des comptes (plan 15 000, déc. 2025 ; exécution des sanctions pénales, déc. 2026) ; Eurostat ; IPP (notes
n° 105 et 120) ; Sénat (rapport n° 780) ; Assemblée nationale (rapports n° 3476 et 3482, scrutins n° 797 et 1243,
amendements) ; Conseil constitutionnel (2025-886 DC, 2026-915 DC) ; comité d'évaluation de la vidéo algorithmique ;
OFDT ; CAE (note n° 52) ; Académie nationale de médecine. Programmes 2027 des candidats (sites officiels).

## 4. Positions (entité × question)

Valeur de la promesse retenue (programme ou déclaration), puis le vote réel s'il existe.
« — » = non positionné ; « à vérifier » = piste non confirmée, exclue du score.

| Entité | Places de prison | Peines alternatives | Peines minimales | Mineurs 16-18 ans | Analyse algorithmique des images | Cannabis |
|---|---|---|---|---|---|---|
| Rassemblement national | +1 | vote -2 | +2 | +2 ; vote +2 | 0 | à vérifier |
| Renaissance | +1 | vote -2 | -1 | +2 ; vote +2 | +2 | à vérifier |
| La France insoumise | -1 | vote +2 | -2 | -1 ; vote -2 | -2 | +2 |
| Parti socialiste | à vérifier | vote +2 | -2 | -1 ; vote -2 | -1 | +1 |
| Les Républicains | à vérifier | vote -2 | +2 | +1 ; vote +2 | +1 | à vérifier |
| Les Écologistes | à vérifier | vote +2 | -2 | — ; vote -2 | -1 | +2 |
| Mouvement démocrate (MoDem) | — | vote -2 | +1 | -1 ; vote +2 | — | — |
| Horizons | +2 | vote -2 | +1 | +1 ; vote +2 | +2 | -2 |
| Parti communiste français | — | vote +1 | -2 | à vérifier | — | — |
| Union des droites pour la République | — | vote -2 | +2 | +2 ; vote +2 | à vérifier | — |
| Marine Le Pen | +1 (via parti) | à vérifier | +2 | +2 (via parti) | 0 | à vérifier |
| Jean-Luc Mélenchon | -1 | à vérifier | -2 (via parti) | -1 | -2 (via parti) | +2 |
| Raphaël Glucksmann | — | — | — | — | — | 0 |
| Gabriel Attal | +1 | -1 | -1 (via parti) | +2 ; vote +2 | +2 | à vérifier |
| Édouard Philippe | +2 | -2 | +2 | +1 | +2 | -2 |
| Bruno Retailleau | à vérifier | à vérifier | +2 (via parti) | +1 | +1 | -2 |
| Fabien Roussel | — | — | -2 (via parti) | — | — | — |
| Nathalie Arthaud | — | — | — | — | — | — |
| Anasse Kazib | — | — | — | — | — | — |
| Delphine Batho | — | — | — | — | — | — |
| Antoine Mikolajczak | — | — | — | — | — | — |
| Clara Egger | — | — | — | — | — | — |
| Juan Branco | à vérifier | à vérifier | — | — | — | à vérifier |
| Natacha Polony | — | -1 | +2 | — | — | — |
| Dominique de Villepin | +1 | -1 | — | — | — | — |
| David Lisnard | +2 | -2 | +2 | +2 | à vérifier | — |
| Nicolas Dupont-Aignan | +2 | -2 | +2 | +2 | — | — |
| Florian Philippot | +2 | — | +2 | +2 | — | — |
| Éric Zemmour | +2 | -2 | +2 | +2 | — | — |

Votes retenus : scrutin AN n° 1243 du 3/04/2025 (article 1er de la PPL « faire exécuter les peines
d'emprisonnement ferme », sens inverse de la mesure : voter pour = contre les alternatives) ; scrutin AN n° 797 du
13/02/2025 (amendement n° 40 sur l'atténuation de peine des plus de 16 ans). Aucun scrutin public ne porte exactement
sur les quatre autres mesures (le scrutin n° 8194 du 10/07/2026 porte sur une prolongation de la vidéo
algorithmique, pas sur une autorisation permanente : écarté).

## 5. Ce qui a été fait pendant la consolidation

1. **Validation** : aucune erreur sur le thème avant ou après.
2. **Doublons de sources fusionnés** (même URL) :
   `pos_pp_philippe_justice` → `pos_prison_philippe_justice` ; `pos_vsa_philippe_securite` →
   `pos_jmin_philippe_securite` ; `pos_pp_lisnard_securite` et `pos_vsa_lisnard_securite` →
   `pos_altinc_lisnard_securite` ; `pos_pp_dlf_justice` → `pos_altinc_dlf_justice` (notes regroupées) ;
   `pos_pp_zemmour_priorites` → `reg_prog_zemmour_2027` ; `pos_canna_branco_voie` → `reg_prog_branco_2027` ;
   `pos_pp_philippot_projet_pdf` → `pos_fdp_philippot_projet_pdf`. La position Polony de
   `justice_alternatives_incarceration` citait `pos_iprod_polony_mesures` (source du thème finances dont la note
   porte sur les cotisations) : remplacée par `pos_pp_polony_mesures` (mesure 10, qui contient le passage).
   Date de la position Lisnard (peines minimales) harmonisée au 2026-11-17, comme ses autres positions issues de la
   même page.
3. **Homogénéisation du codage** :
   - *Horizons / places de prison* : passé de `a_verifier` à **+2 `verifie`** (programme de son président,
     30 000 places, rattaché par `pos_fdp_horizons_organisation`), comme Horizons l'est déjà sur les mineurs, la
     vidéo et le cannabis.
   - *Orateurs de groupe en commission* : `justice_peines_planchers` (et la vidéo, via les amendements de groupe)
     les traitait comme déclarations du parti ; `justice_mineurs` non. J'ai appliqué la même règle aux mineurs, à
     partir du rapport n° 3482 (commission des lois, 18/11/2026), relu aujourd'hui : **PS -1** (« Le principe
     d'atténuation en est la traduction ; nous la défendrons. » ; -1 et non -2 car le texte combattu est plus large
     que la mesure), **MoDem -1** (« Renverser le principe actuel affaiblirait l'individualisation de la justice » ;
     position la plus récente, qui remplace le programme Ensemble 2024), **UDR +2** (« Nous voterons les amendements
     qui tendent à supprimer l'excuse de minorité pour les jeunes de 16 ans et plus »). Trois sources créées :
     `pos_jmin_cion_soc_saulignac`, `pos_jmin_cion_dem_brocard`, `pos_jmin_cion_udr_ricourt_vaginay`.
     **PCF laissé `a_verifier`** : l'oratrice GDR (Mme K/Bidi) s'oppose à l'article 2, mais son rattachement au PCF
     n'est pas établi (GDR : 10 membres PCF sur 17).
4. **Contrôle par échantillon** (relu aujourd'hui dans la source, tout concorde) :
   - chiffres : densité 144,3 %, DDSE 16 778, mineurs détenus 811 (PDF DAP du 1/11/2026) ; récidive 34,2 % (2020)
     et 31,7 % (2019) (IRJ n° 27) ; 62 % de faux positifs, 168/270 (rapport du comité, p. 55) ; 129,33 €/jour
     (QE 13927) ; Eurostat FR 117,47 et DE 70,45, IT 107,72, ES 121,81, BE 106,46 (2024) ; OFDT 15,4 % / 3,4 % /
     21,8 % ;
   - positions : Philippe (justice : 30 000 places, peines planchers, courtes peines, excuse de minorité limitée au
     narcotrafic, « mise à jour le 18 novembre 2026 » ; santé : « Non, ni dépénalisation ni légalisation. »),
     Zemmour (100 000 places, peines plancher, fin des aménagements et de l'excuse de minorité), Debout la France
     (40 000 places, majorité pénale à 16 ans, peines plancher, abrogation de la loi de 2019), Lisnard (peines
     planchers, aménagements, majorité pénale, « IA de prévention »), Attal (« Pérenniser la vidéoprotection
     algorithmique »).

## 6. Reste à vérifier / à arbitrer

- **Choix de méthode à valider** : orateur d'un groupe en commission ou amendement d'un groupe = déclaration du parti
  rattaché (registre). Appliqué désormais à tout le thème. Rattachements partiels : Écologiste et Social → Les
  Écologistes (30/39), GDR → PCF (10/17). Mme Faucillon (GDR) fonde la position PCF sur les peines minimales.
- **Seuil « fortement »** (places de prison) : +2 seulement pour un objectif chiffré en dizaines de milliers de
  places ; RN, Renaissance et Attal à +1.
- **Vote n° 1243** (alternatives) : l'article voté relevait aussi le seuil d'aménagement de un à deux ans ; EPR
  (-2) et PCF (+1, un seul votant) discutables.
- **Vote n° 8194** (vidéo, prolongation) non utilisé, alors que le CADRAGE l'envisageait : à trancher.
- **via_parti** appliqué à des candidats dont le programme est muet sur le sujet (Mélenchon, Attal, Retailleau,
  Roussel sur les peines minimales ; Mélenchon sur la vidéo ; Le Pen sur prisons et mineurs).
- **PS +1 et Glucksmann 0** sur le cannabis (renvoi à une convention citoyenne) : codage discutable.
- **Positions à vérifier** : places de prison (PS, LR, Écologistes, Retailleau, Branco) ; alternatives (Le Pen,
  Mélenchon, Retailleau, Branco) ; mineurs (PCF) ; vidéo (UDR, Lisnard) ; cannabis (RN, Renaissance, LR, Le Pen,
  Attal, Branco).
- **Faits non vérifiés** : issue de la PPL « peines d'emprisonnement ferme » en 2e lecture ; projet de loi sur
  l'exécution des peines annoncé le 4/02/2026 ; texte Légifrance de la loi n° 2026-798 (amende forfaitaire à 500 €
  lue seulement dans « La loi en clair » du Sénat) ; données SSMSI (site bloqué) ; comparaisons EUDA par pays ;
  SPACE I (densité européenne).
- **Sources non utilisées gardées volontairement** (avertissements) : `jus_senat_dossier_ppl_peines_fermes`,
  `jus_an_dossier_ppl3335_peine_minimale`, `jus_senat_loi_en_clair_ripost` : elles appuient des faits des
  contextes, et le schéma n'a pas de champ « sources du contexte ».
- **Doublons hors périmètre** (à fusionner globalement, en reprenant les notes) : `pos_effp_lfi_aec_justice`
  (finances) = `pos_prison_melenchon_aec_ch2` ; `pos_iprod_polony_mesures` (finances) = `pos_pp_polony_mesures`.
  Les sources `pos_pp_cion_*` et `pos_jmin_cion_*` partagent l'URL de leur rapport (`jus_an_rapport3476_*`,
  `pos_jmin_an_rapport_3482`) volontairement : une source par orateur, de type déclaration.
- Notes perdues par la fusion vers `reg_prog_branco_2027` : la position cannabis de Branco est `a_verifier` car
  son programme soumet la politique des drogues à un référendum à deux options tout en proposant ailleurs des
  « monopoles d'État » sur toute drogue.

## 7. Fichiers à télécharger par l'utilisateur

Détail (URL, passage à lire, champ visé) dans `docs/a_telecharger/` :
`justice.md` et `positions_justice_*.md`. Principaux :

- EUDA : usage de cannabis des 15-34 ans par pays → comparaisons UE ;
- SSMSI Interstats : mineurs mis en cause (10 ans), interpellations pour usage ;
- Légifrance : loi n° 2026-798 (amende forfaitaire délictuelle, article 50) ; CJPM L.121-5 à L.121-7 ;
- AN : 2e lecture de la PPL n° 1655 (éventuel scrutin plus récent que le n° 1243) ; séance du 26/11/2026 sur la
  PPL n° 2561 (mineurs) ;
- SPACE I 2025 (Conseil de l'Europe) ; « Chiffres clés de la Justice » 2017-2025 (TIG, quantum) ;
- vidéos franceinfo 12/11/2026 et BFMTV 03/11/2026 (Retailleau, 40 000 places) ; CNews 8/09/2026 (Retailleau,
  majorité pénale) ; France Inter 10/07/2023 (Bardella, cannabis) ; BFM Politique 08/06/2025 (Roussel) ;
- programmes à venir : thèmes Justice et Sécurité de Retailleau, plan justice de Le Pen, livrets suivants de
  Glucksmann, programme propre des Écologistes et du MoDem, position UDR/Ciotti.
