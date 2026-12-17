# Phase 3 — Thème « Énergie » : bilan de consolidation

Date : 2026-12-17. Périmètre : `content/questions/energie_*.json`, `content/indicateurs/energie_*.json`,
`content/sources/energie.json`, `content/sources/positions_energie_*.json`, `docs/a_telecharger/energie.md`.

`npm run validate-content` : **0 erreur** sur le thème. Restent des avertissements attendus : 13 positions « à vérifier »,
`arbitrage_avec` vers `europe_primaute_droit` (question pas encore rédigée), et la source de contexte non citée
`ene_pe_envi_co2_voitures_2026` (date de la proposition de la Commission, décembre 2025, citée dans le contexte de
`energie_thermique_2035` ; le schéma n'a pas de champ de sources pour `contexte`).

## 1. Questions

| id | Intitulé | Indicateurs | Mini-jeu | Consensus | Coût estimé | Arguments |
|---|---|---|---|---|---|---|
| `energie_nouveaux_reacteurs` | Faut-il construire de nouveaux réacteurs nucléaires ? | part du nucléaire, coût EPR2, coût du système 2060 (RTE) | part du nucléaire 2025 | partiel | null | 3 / 3 |
| `energie_eolien_terrestre` | Faut-il poursuivre le développement de l'éolien terrestre ? | puissance éolienne terrestre, part de l'éolien dans la consommation | part de l'éolien 2025 | partiel | null | 3 / 3 |
| `energie_marche_europeen` | Faut-il que la France fixe ses prix de l'électricité en dehors du marché européen ? | prix ménages (Eurostat), solde des échanges | solde exportateur 2025 | partiel | null | 3 / 3 |
| `energie_taxe_carbone` | Faut-il reprendre la hausse progressive de la taxe carbone (composante carbone des taxes sur les carburants et combustibles fossiles) ? | composante carbone 2014-2018, émissions GES | émissions 2025 | partiel | null | 3 / 3 |
| `energie_thermique_2035` | Faut-il maintenir l'objectif européen de fin de vente des voitures neuves émettant du CO₂ en 2035 ? | part des voitures électriques neuves, émissions des transports | part VE neuves 2025 | partiel | null | 3 / 3 |

`arbitrage_avec` : nouveaux réacteurs ↔ éolien terrestre (réciproque) ; nouveaux réacteurs et taxe carbone →
`finances_deficit_3pct` ; marché européen → `europe_primaute_droit` ; voitures 2035 : aucun (le cadrage ne nomme pas de
question précise).

## 2. Indicateurs (11)

| id | Unité | Nature | Source principale |
|---|---|---|---|
| `energie_part_nucleaire_production` | % de la production | fait | RTE, Bilan électrique 2025 |
| `energie_cout_epr2_estimations` | Md€ (euros 2020) | projection | Cour des comptes (janv. 2025) ; EDF (devis déc. 2025, décision d'investissement du 10/12/2026) |
| `energie_cout_systeme_electrique_2060` | Md€/an | projection | RTE, Futurs énergétiques 2050 (oct. 2021), résumé exécutif |
| `energie_eolien_terrestre_puissance` | GW | fait | SDES, tableaux de bord éolien (T4 2022 à T2 2026) |
| `energie_eolien_part_consommation` | % de la consommation | fait | SDES, tableaux de bord éolien |
| `energie_prix_electricite_menages` | €/kWh | fait | Eurostat `nrg_pc_204` |
| `energie_solde_echanges_electricite` | TWh | fait | CRE (2026) ; RTE, Bilan 2025 |
| `energie_composante_carbone` | €/tCO₂ | fait | Ministère, guide 2026 de la fiscalité des énergies (série 2014-2018) |
| `energie_emissions_ges_france` | MtCO₂e | fait | Ministère, fiche SECTEN 2026 |
| `energie_emissions_transports` | MtCO₂e | fait | Ministère, fiche SECTEN 2026 |
| `energie_part_voitures_electriques_neuves` | % des voitures neuves | fait (calcul décrit) | Eurostat `road_eqr_carpda` |

## 3. Sources principales

- RTE (Bilan électrique 2025, Futurs énergétiques 2050, Bilan prévisionnel) ; CRE (économie du système électrique, 2026) ;
  Cour des comptes (filière EPR, 2025) ; EDF (communiqués du devis EPR2 et de la décision du 10/12/2026).
- SDES (tableaux de bord éolien) ; Eurostat (prix, immatriculations) ; ministère de la Transition écologique (SECTEN 2026,
  guide fiscalité 2026) ; CAE (note n° 50) ; Haut Conseil pour le climat (avis SNBC 3).
- Sénat (débat PPE 3 du 23/02/2026) ; décret PPE 3 n° 2026-76 (via Ineris) ; Parlement européen (position du 15/12/2026).
- Positions : programmes 2027 des candidats, scrutins AN n° 1533 (2023), 2521, 2579, 832 (2025), Sénat n° 281 (2023),
  votes du Parlement européen du 15/12/2026, amendements AN (RN, GDR) ; voir `content/sources/positions_energie_*.json`.

## 4. Positions (promesses ; votes entre parenthèses)

✔ = vérifiée ; « (parti) » = `via_parti`. « — » = pas de promesse, seulement un vote. Les votes sont des positions passées,
affichées à part ; ils ne servent au score qu'à défaut de promesse vérifiée.

| Entité | Nouveaux réacteurs | Éolien terrestre | Prix hors marché européen | Taxe carbone | Voitures 2035 |
|---|---|---|---|---|---|
| Rassemblement national | +2 ✔ (vote +2) | -2 ✔ (vote -2) | +2 ✔ | -1 ✔ | -2 ✔ (vote -2) |
| Renaissance | +2 ✔ (vote +2) | +1 ✔ (vote +1) | -1 ✔ | -1 ✔ | — (vote -1) |
| La France insoumise | -2 ✔ (vote -2) | +2 ✔ (vote +1) | +2 ✔ | non positionné | +1 ✔ (vote +2) |
| Parti socialiste | à vérifier (vote 0) | non positionné (vote +1) | non positionné | non positionné | — (vote -1) |
| Les Républicains | +1 ✔ (vote +2) | -1 ✔ (vote -2) | non positionné | non positionné | -2 ✔ (vote -1) |
| Les Écologistes | -2 ✔ (vote -2) | +2 ✔ (vote +1) | non positionné | à vérifier | +2 ✔ (vote +2) |
| Mouvement démocrate (MoDem) | +2 ✔ (vote +2) | non positionné (vote +1) | -1 ✔ | non positionné | — (vote -1) |
| Horizons | +2 ✔ (vote +2) | à vérifier (vote +1) | -1 ✔ | non positionné | — (vote -1) |
| Parti communiste français | non positionné (vote +1) | non positionné | +2 ✔ | non positionné | à vérifier |
| Union des droites pour la République | non positionné (vote +2) | non positionné (vote -2) | non positionné | non positionné | — (vote -2) |
| Marine Le Pen | +2 ✔ (vote +2) | -2 ✔ | +2 ✔ | -1 ✔ | -2 ✔ (parti) |
| Jean-Luc Mélenchon | -2 ✔ | +2 ✔ | +2 ✔ | non positionné | +1 ✔ |
| Raphaël Glucksmann | à vérifier | à vérifier | non positionné | non positionné | — (vote -1) |
| Gabriel Attal | +2 ✔ | +1 ✔ | non positionné | -1 ✔ | non positionné |
| Édouard Philippe | +2 ✔ | à vérifier | non positionné | non positionné | non positionné |
| Bruno Retailleau | +2 ✔ (vote +2) | -1 ✔ | +1 ✔ | non positionné | -2 ✔ |
| Fabien Roussel | +2 ✔ (vote +2) | à vérifier | +2 ✔ | non positionné | non positionné |
| Nathalie Arthaud | non positionné | non positionné | non positionné | non positionné | non positionné |
| Anasse Kazib | non positionné | non positionné | non positionné | non positionné | non positionné |
| Delphine Batho | non positionné (vote -2) | non positionné | non positionné | non positionné | non positionné |
| Antoine Mikolajczak | non positionné | non positionné | non positionné | +2 ✔ | non positionné |
| Clara Egger | non positionné | non positionné | non positionné | non positionné | non positionné |
| Juan Branco | +2 ✔ | non positionné | +2 ✔ | non positionné | non positionné |
| Natacha Polony | non positionné | non positionné | non positionné | à vérifier | non positionné |
| Dominique de Villepin | +1 ✔ | à vérifier | +1 ✔ | à vérifier | non positionné |
| David Lisnard | +2 ✔ | non positionné | non positionné | à vérifier | non positionné |
| Nicolas Dupont-Aignan | +1 ✔ (vote +2) | -1 ✔ | +2 ✔ | -1 ✔ | -2 ✔ |
| Florian Philippot | +1 ✔ | -2 ✔ | +2 ✔ | non positionné | -2 ✔ |
| Éric Zemmour | non positionné | non positionné | non positionné | -1 ✔ | -2 ✔ |

Promesses vérifiées / à vérifier / non positionnées : nouveaux réacteurs 18 / 2 / 9 ; éolien 11 / 5 / 13 ;
marché européen 14 / 0 / 15 ; taxe carbone 7 / 4 / 18 ; voitures 2035 10 / 1 / 12 (+ 6 entités avec un vote seulement).

## 5. Travail de consolidation (2026-12-17)

**Doublons de sources fusionnés** (même URL, ids du périmètre ; notes concaténées par question) :

| Id conservé | Id(s) retiré(s) |
|---|---|
| `pos_th35_ecologistes_programme_2026` | `pos_tc_ecologistes_programme_pdf` |
| `pos_enr_ensemble_legislatives_2024` | `pos_eme_ensemble_legislatives_2024` |
| `pos_enr_attal_plan_energie` | `pos_eol_attal_plan_messmer_2` |
| `pos_enr_philippot_projet_pdf` | `pos_eol_philippot_projet_2026` (et les positions Philippot « voitures 2035 » et « marché européen » citent désormais cet id au lieu de `pos_fdp_philippot_projet_pdf`) |
| `pos_enr_philippe_energie` | `pos_eol_philippe_energie` |
| `pos_enr_glucksmann_souverainete` | `pos_eol_glucksmann_souverainete` |
| `pos_enr_villepin_chapitre1` | `pos_eol_villepin_chapitre_1` (et la position Villepin « taxe carbone » cite cet id au lieu de `pos_def3_villepin_chapitre1`) |
| `pos_enr_egger_programme_pdf` | `pos_eol_egger_programme_pdf` |
| `pos_enr_lisnard_renouveau_civique` | `pos_tc_lisnard_renouveau_civique` |

Doublons restants **hors périmètre** (fichiers d'autres thèmes, non modifiés) : même URL que
`pos_fdp_philippot_projet_pdf` (finances), `pos_def3_villepin_chapitre1` (finances) et
`reg_prog_ensemble_legislatives_2024` (registre, non utilisé). À fusionner lors de l'intégration finale.

**Cohérence entre questions** :
- Dates homogénéisées pour une même source : page Attal « plan Messmer 2 » → 2026-12-12 (version lue, mise à jour ;
  publiée le 23/09/2026) pour Attal et Renaissance sur les deux questions ; PDF Philippot → 2026-09-24 (version lue)
  sur les quatre questions ; programme Villepin → 2026-11-20 (date de publication, article LCP relu) pour les nouveaux réacteurs.
- Propositions anonymisées recentrées sur la question (une seule dimension) : LR et Philippot (nouveaux réacteurs) ne
  mentionnent plus l'éolien, traité dans sa propre question.
- Même source, codage cohérent : programme des Écologistes (-2 réacteurs, +2 éolien, +2 voitures 2035, piste taxe carbone) ;
  tribune LR 2025 (+1 réacteurs, -1 éolien, -2 voitures 2035) ; Avenir en commun (-2 réacteurs, +2 marché) ;
  programme Ensemble 2024 (+2 réacteurs, -1 marché) pour Renaissance, MoDem, Horizons.

**Contrôle par échantillon (relu aujourd'hui dans les sources)** — aucun écart trouvé :
- Chiffres : devis EPR2 72,8 Md€₂₀₂₀ et décision du 10/12/2026 (EDF) ; éolien terrestre 24,1 GW fin 2025 et 10,9 % de la
  consommation (SDES T4 2025) ; prix ménages 2025-S1 0,2671, 2025-S2 0,2561, 2026-S1 0,2485 €/kWh (Eurostat) ; part des
  voitures électriques neuves 2024 = 295 053 / 1 781 580 = 16,6 % et 2025 = 340 215 / 1 750 338 = 19,4 % (Eurostat).
- Positions : Attal (14 EPR 2 ; « l'éolien […] doivent accélérer aussi ») ; Retailleau mesure 83 (6 EPR2 + 8) ;
  Mikolajczak (100 €/tCO₂e en 2030, 80 % reversés) ; Roussel (20 EPR2 et 12 petits réacteurs) ; Le Pen, Bruxelles
  14/10/2026 (« La France fixera elle-même son prix intérieur ») ; Philippot (éolien, 2035, marché, nucléaire) ;
  Écologistes (éolien terrestre, sortie du nucléaire, objectif 100 % 2035) ; Villepin (six EPR2 ; fourchette carburant).
- Non relu : fiche SECTEN 2026 (serveur du ministère sans réponse).

## 6. Ce qui reste à vérifier

- **Positions « à vérifier »** : PS et Glucksmann (nouveaux réacteurs) ; Horizons, Glucksmann, Philippe, Roussel, Villepin
  (éolien terrestre : renouvelables citées sans le mot « éolien ») ; Écologistes, Polony, Villepin, Lisnard (taxe carbone) ;
  PCF (voitures 2035, plan « Empreinte 2050 » inaccessible).
- **Non positionnés par manque de recherche** (quota de recherche web épuisé pour deux agents) : marché européen et taxe
  carbone pour PS, LR, Écologistes, UDR, Zemmour, Attal, Philippe, Glucksmann, Lisnard, Polony, Batho.
- **Choix de codage à valider en phase 4** : votes « contre l'arrêt de l'éolien » codés +1 ; votes PE du 15/12/2026
  (contre le rejet puis pour le texte à 95 % = -1) ; baisses de taxes sur l'énergie et « aucune hausse d'impôt » codées -1
  sur la taxe carbone ; contrats pour différence (Retailleau, Villepin) codés +1 sur le marché européen ; UDR codé sur
  2 votants (scrutin 832) et 6 votants (scrutin 2521) ; Renaissance codé tantôt sur le programme Ensemble 2024
  (réacteurs, marché), tantôt sur le programme d'Attal (éolien, taxe carbone) selon la source disponible.
- **Ambiguïtés d'intitulé** : « maintenir l'objectif européen 2035 » (100 % en vigueur ou 95 % en négociation) ;
  « fixer ses prix en dehors du marché européen » (zone grise des contrats pour différence).
- **Données** : objectifs officiels de la PPE 3 (annexe du décret non lue ; 40 GW et « 6 + 8 EPR2 » viennent du débat
  au Sénat) ; composante carbone après 2018 ; part de l'éolien 2023 et solde des échanges 2023 absents ; coût du système
  2060 antérieur à la hausse des devis EPR2 ; rupture de série Eurostat 2025.

## 7. Fichiers à télécharger par l'utilisateur

Détail (URL, quoi lire, pour quel champ) dans :
- `docs/a_telecharger/energie.md` : annexe du décret PPE 3 (Légifrance, 403) ; pages PPE 3 d'economie.gouv.fr / info.gouv.fr ;
  actualisation 2026 des Futurs énergétiques 2050 de RTE ; tarifs 2026 de l'accise sur les énergies ; données SDES
  éolien T4 2023 ; métadonnées Eurostat `road_eqs_esms` ; rapport annuel 2026 du HCC.
- `docs/a_telecharger/positions_energie_*.md` : projet socialiste (EPR2) ; livrets suivants de Glucksmann ; programme
  et communiqués du RN (rassemblementnational.fr illisible) ; site de l'UDR ; programme de Reconquête ; plan climat PCF
  « Empreinte 2050 » ; relevé nominal PE du 15/12/2026 (PV-10-2026-12-15-RCV) et amendements A10-0315/2026 ;
  scrutin AN sur l'amendement 286 au PLF 2027 ; déclarations presse sur la taxe carbone et le marché européen.
