# Boussole 2027 — Rapport de fin de phase 3 (intégration du 2026-12-17)

Ce rapport fait le bilan du contenu réel rédigé pour les 3 thèmes du prototype (finances, énergie, justice) et de
l'intégration finale. Les détails par thème sont dans `docs/phase3/{finances,energie,justice}.md`, le registre dans
`docs/REGISTRE_CANDIDATS.md`.

Tous les comptes ci-dessous sont calculés par script sur `content/` au 2026-12-17, après intégration.

## 1. État des contrôles

| Contrôle | Résultat |
|---|---|
| `npm run validate-content:strict` | **0 erreur**, 77 avertissements (55 positions `a_verifier`, 14 `arbitrage_avec` vers des questions pas encore rédigées, 8 sources de contexte non citées) |
| `npx tsc -b` | OK |
| `npm test` | 19 fichiers, **284 tests réussis**, 0 ignoré, 0 `todo` |
| `npm run lint` | OK (0 erreur) |
| `npm run build` | OK (le `prebuild` lance désormais `validate-content:strict`) |
| Contenu factice dans `content/` | aucun (`check-sources` : 0 élément factice) |

Changements de code à l'intégration :
- `src/content/content.test.ts` : le bloc « complet, mode strict » est désormais **toujours actif** (constante
  `CONTENU_FINAL`, variable `BOUSSOLE_STRICT` et `it.todo` retirés du test). Il exige 0 erreur en mode normal et
  strict, au moins une question par thème et un indicateur `reference_budget_etat`.
- `package.json` : `prebuild` passe de `validate-content` à `validate-content:strict` (le build refuse tout contenu
  factice).
- `content/README.md` : encadré « état actuel » mis à jour.

## 2. Ce qui est fait

### 2.1 Registre (29 entités)

10 partis (un par groupe de l'Assemblée structuré par un parti ; LIOT exclu car pluripartite) et 19 candidats
déclarés ayant publié un programme 2027, même partiel. Méthode et exclusions : `docs/REGISTRE_CANDIDATS.md`.

### 2.2 Questions (16) et indicateurs (33)

| Thème | Questions | Indicateurs | Question d'estimation | `cout_estime` renseigné |
|---|---|---|---|---|
| Finances publiques | 5 : déficit sous 3 %, dépense publique, impôt minimum hauts patrimoines, impôts de production, effectifs de la fonction publique | 10 (dont l'indicateur `reference_budget_etat`) | 4 / 5 (pas pour les impôts de production) | 0 / 5 |
| Énergie & climat | 5 : nouveaux réacteurs, éolien terrestre, marché européen, taxe carbone, voitures 2035 | 11 | 5 / 5 | 0 / 5 |
| Justice & sécurité | 6 : places de prison, alternatives à l'incarcération, peines minimales, mineurs, vidéo algorithmique, cannabis | 12 | 6 / 6 | 0 / 6 |

Aucun `cout_estime` n'est renseigné : aucun chiffrage n'a pu être lu sur une source primaire (voir §5).

### 2.3 Sources (267, réparties sur 20 fichiers de `content/sources/`)

| Type | Nombre |
|---|---|
| programme | 87 |
| declaration | 70 |
| rapport_institutionnel | 26 |
| presse (jamais seule pour un chiffre ; sert à dater) | 21 |
| statistique_officielle | 20 |
| vote_parlementaire | 13 |
| texte_juridique | 12 |
| organisation_internationale | 10 |
| etude | 8 |

Toutes ont `date_consultation` = 2026-12-17.

### 2.4 Positions par thème

« Promesses » = positions issues d'un programme ou d'une déclaration (une par entité et par question).
« Votes » = positions `origine: "vote"` vérifiées (comptées à part, comme dans l'app).

| Thème | Questions | Promesses vérifiées | À vérifier | Non positionnées | Votes vérifiés |
|---|---|---|---|---|---|
| Finances | 5 | 75 | 25 | 41 | 19 |
| Énergie | 5 | 60 | 12 | 67 | 34 |
| Justice | 6 | 78 | 18 | 68 | 20 |
| **Total** | **16** | **213** (46 %) | **55** (12 %) | **176** (38 %) | **73** |

(16 questions × 29 entités = 464 promesses attendues ; 213 + 55 + 176 = 444 : les 20 cases restantes sont des
entités qui n'ont qu'un vote sur la question, sans promesse.) 8 promesses vérifiées sont reprises du parti
(`via_parti: true`).

### 2.5 Positions par entité (promesses vérifiées / à vérifier / non positionnées)

| Entité | Type | Finances | Énergie | Justice | **Total V/A/N** | Votes |
|---|---|---|---|---|---|---|
| La France insoumise | parti | 5/0/0 | 4/0/1 | 5/0/0 | **14/0/1** | 7 |
| Renaissance | parti | 5/0/0 | 4/0/0 | 4/1/0 | **13/1/0** | 7 |
| Rassemblement national | parti | 3/2/0 | 5/0/0 | 4/1/0 | **12/3/0** | 7 |
| Horizons | parti | 5/0/0 | 2/1/1 | 5/0/0 | **12/1/1** | 7 |
| Les Républicains | parti | 4/0/1 | 3/0/2 | 3/2/0 | **10/2/3** | 7 |
| Les Écologistes | parti | 3/1/0 | 3/1/1 | 3/1/1 | **9/3/2** | 7 |
| Parti socialiste | parti | 2/2/0 | 0/1/3 | 4/1/0 | **6/4/3** | 7 |
| MoDem | parti | 1/2/1 | 2/0/2 | 2/0/3 | **5/2/6** | 7 |
| Parti communiste français | parti | 1/2/1 | 1/1/3 | 1/1/3 | **3/4/7** | 4 |
| UDR | parti | 1/1/3 | 0/0/4 | 2/1/2 | **3/2/9** | 6 |
| Jean-Luc Mélenchon | candidat | 5/0/0 | 4/0/1 | 5/1/0 | **14/1/1** | 0 |
| Gabriel Attal | candidat | 5/0/0 | 3/0/2 | 5/1/0 | **13/1/2** | 1 |
| Marine Le Pen | candidat | 3/2/0 | 5/0/0 | 4/2/0 | **12/4/0** | 1 |
| Édouard Philippe | candidat | 5/0/0 | 1/1/3 | 6/0/0 | **12/1/3** | 0 |
| Bruno Retailleau | candidat | 4/0/1 | 4/0/1 | 4/2/0 | **12/2/2** | 1 |
| Nicolas Dupont-Aignan | candidat | 3/0/2 | 5/0/0 | 4/0/2 | **12/0/4** | 1 |
| Dominique de Villepin | candidat | 4/0/1 | 2/2/1 | 2/0/4 | **8/2/6** | 0 |
| David Lisnard | candidat | 3/0/2 | 1/1/3 | 4/1/1 | **8/2/6** | 0 |
| Florian Philippot | candidat | 1/1/3 | 4/0/1 | 3/0/3 | **8/1/7** | 0 |
| Éric Zemmour | candidat | 2/2/1 | 2/0/3 | 4/0/2 | **8/2/6** | 0 |
| Fabien Roussel | candidat | 2/1/2 | 2/1/2 | 1/0/5 | **5/2/9** | 1 |
| Juan Branco | candidat | 3/1/1 | 2/0/3 | 0/3/3 | **5/4/7** | 0 |
| Antoine Mikolajczak | candidat | 2/0/3 | 1/0/4 | 0/0/6 | **3/0/13** | 0 |
| Natacha Polony | candidat | 0/2/3 | 0/1/4 | 2/0/4 | **2/3/11** | 0 |
| Raphaël Glucksmann | candidat | 0/2/3 | 0/2/2 | 1/0/5 | **1/4/10** | 1 |
| Nathalie Arthaud | candidat | 1/3/1 | 0/0/5 | 0/0/6 | **1/3/12** | 0 |
| Anasse Kazib | candidat | 1/1/3 | 0/0/5 | 0/0/6 | **1/1/14** | 0 |
| Delphine Batho | candidat | 1/0/4 | 0/0/5 | 0/0/6 | **1/0/15** | 0 |
| Clara Egger | candidat | 0/0/5 | 0/0/5 | 0/0/6 | **0/0/16** | 0 |

(Les « votes » d'un candidat sont des votes nominatifs qu'il a émis lui-même comme parlementaire : scrutin AN
n° 1533 de 2023 sur le nucléaire pour Le Pen, Roussel, Dupont-Aignan et Batho ; scrutin du Sénat n° 281 de 2023
pour Retailleau ; scrutin AN n° 797 pour Attal ; votes du Parlement européen du 15/12/2026 pour Glucksmann.)
(Les 20 promesses « manquantes » du §2.4 sont des cases sans promesse mais avec un vote : 10 partis sur les
alternatives à l'incarcération, 4 sur les impôts de production, 5 partis et Glucksmann sur les voitures 2035.)

### 2.6 Équilibre d'effort entre entités — à surveiller

- **Écart fort entre candidats** : 6 candidats ont 12 à 14 promesses vérifiées sur 16, 7 en ont 0 à 3
  (Egger 0, Glucksmann, Arthaud, Kazib, Batho 1, Polony 2, Mikolajczak 3). La cause principale est la **taille des
  programmes publiés** (12 des 19 n'ont publié qu'une partie : livrets, premières mesures ; Glucksmann n'a qu'un
  livret « écologie », Egger un programme centré sur les institutions), pas un tri des sources : chaque programme
  publié a été ouvert et lu. Mais l'utilisateur doit savoir que **le score d'un candidat peu couvert repose sur 0 à
  3 questions**, donc qu'il est fragile.
- **Biais d'effort identifié** : sur l'énergie (marché européen, taxe carbone), plusieurs non-positionnements
  viennent de l'**épuisement du quota de recherche web** des agents, et non d'un constat qu'il n'existe pas de
  position : PS, LR, Écologistes, UDR, Zemmour, Attal, Philippe, Glucksmann, Lisnard, Polony, Batho. Ces cases
  sont à reprendre en priorité (phase 4) pour ne pas désavantager ces entités.
- **Partis** : PCF, UDR et MoDem sont nettement moins couverts (3 à 5 promesses vérifiées) faute de programme 2027
  propre (le MoDem et l'UDR n'en ont pas publié ; celui du PCF est celui de son candidat). Les grands partis
  disposent en plus de 7 votes chacun, ce qui compense en partie.
- **Votes** : PCF (4) et UDR (6) ont moins de votes codés, car les groupes GDR et UDR comptaient souvent très peu
  de votants (voir §4).

## 3. Doublons de sources fusionnés à l'intégration (même URL)

Les références de toutes les questions ont été mises à jour, les notes regroupées (rien de lu n'est perdu).

| Id conservé | Id(s) retiré(s) | Remarque |
|---|---|---|
| `pos_fdp_philippot_projet_pdf` | `pos_enr_philippot_projet_pdf` | Dates contradictoires (03/09 contre 24/09/2026). **PDF retéléchargé et relu aujourd'hui** : métadonnées « créé le 3 septembre 2026, modifié le 24 septembre 2026 ». Date de publication retenue : 24/09/2026 (version lue), comme le thème énergie. Les 4 positions Philippot datées du 03/09 (dépense publique, mineurs, peines minimales, places de prison) passent au 24/09. Les passages « Sécurité, Justice » cités par ces positions (places de prison, peines planchers, justice des mineurs) ont été relus dans le PDF et ajoutés à la note, qui ne les contenait plus depuis la fusion faite par l'agent justice. |
| `pos_enr_villepin_chapitre1` | `pos_def3_villepin_chapitre1` | Notes des deux thèmes regroupées. |
| `reg_prog_nfp_legislatives_2024` | `pos_effp_nfp_contrat_2024` | Source du registre **retypée `declaration`** (GUIDE_CODAGE §1.4 : le programme d'une élection précédente vaut déclaration datée, pas programme 2027). Date de publication 14/06/2024 (présentation du programme, lue dans `pos_effp_presse_ap_nfp`) ; les métadonnées du PDF, relues aujourd'hui, donnent le 27/06/2024 (version mise en ligne). |
| `reg_prog_ensemble_legislatives_2024` | `pos_enr_ensemble_legislatives_2024` | Retypée `declaration` pour la même raison. Date 20/06/2024 : métadonnées du PDF **relues aujourd'hui** (créé le 20/06/2024). Cette source était auparavant « non utilisée ». |
| `pos_prison_melenchon_aec_ch2` | `pos_effp_lfi_aec_justice` | Notes des deux thèmes regroupées. |
| `pos_pp_polony_mesures` | `pos_iprod_polony_mesures` | Titre généralisé (« Projet — Les 15 mesures ») ; notes regroupées (mesure 10 et mesure sur les cotisations). |

**Doublons d'URL conservés volontairement** : le rapport AN n° 3476 (`jus_an_rapport3476_peine_minimale` +
7 sources `pos_pp_cion_*`) et le rapport n° 3482 (`pos_jmin_an_rapport_3482` + 3 sources `pos_jmin_cion_*`). Chaque
source `cion_*` désigne l'intervention d'un orateur différent (type `declaration`), alors que la source du rapport
lui-même est un `rapport_institutionnel` qui sert aux contextes : les fusionner perdrait l'attribution par orateur.
Les requêtes Eurostat qui partagent un même jeu de données (`gov_10dd_edpt1`, `gov_10a_main`) ont des paramètres
différents : ce ne sont pas des doublons.

Les comptes rendus `docs/phase3/*.md` citent encore les anciens ids : ce sont des journaux de travail, non modifiés.

## 4. Points douteux et décisions à valider par l'utilisateur

**Règles de méthode (impact sur de nombreuses positions)**
1. **Parti ← programme de son dirigeant** (finances, justice, une partie de l'énergie) : Renaissance (Attal,
   secrétaire général), Horizons (Philippe, président), LR (Retailleau, président) reçoivent la position du
   programme de leur dirigeant quand une page officielle établit le lien. Si la règle est refusée, 9 positions de
   finances, Horizons sur les places de prison, et les cas antérieurs (RN dépense et effectifs, LR et Renaissance
   déficit, Renaissance dépense) repassent en `a_verifier`. Le site de Philippe est édité par son association de
   financement, pas par Horizons.
2. **Orateur de groupe en commission = déclaration du parti** (justice : peines minimales, mineurs, vidéo) : à
   valider. Rattachements partiels : Écologiste et Social → Les Écologistes (30/39 députés), GDR → PCF (10/17).
3. **Méthode Renaissance non homogène en énergie** : programme Ensemble 2024 pour réacteurs et marché européen,
   programme d'Attal pour éolien et taxe carbone.
4. **`via_parti` appliqué à des candidats dont le programme ne dit rien du sujet** (Mélenchon, Attal, Retailleau,
   Roussel sur les peines minimales ; Mélenchon sur la vidéo ; Le Pen sur les prisons et les mineurs).
5. **Glucksmann rattaché à `parti_ps`** (soutien du PS) alors que son parti est Place publique : une reprise
   « via parti » du PS pour lui serait discutable.
6. **Périmètre** : LIOT et les partis sans groupe propre (RPS, UDI…) exclus ; Cazeneuve, Bertrand, Lassalle,
   Rohou, Riner et 14 autres déclarés exclus faute de programme lu ou de candidature confirmée. Marine Tondelier
   exclue (les Écologistes ont rallié Mélenchon le 13/12/2026).
7. Vote n° 8194 (prolongation de la vidéo algorithmique) non utilisé alors que le CADRAGE l'envisageait.

**Codages à la limite** (détail dans `docs/phase3/*.md`) : LFI -1 sur le déficit ; Attal +1 / Philippe +2 sur la
dépense ; ISF rétabli codé +1 (Villepin, Branco, Mikolajczak) ; Zemmour -2 sur l'impôt plancher ; Kazib -2 sur la
dépense ; vote contre l'arrêt de l'éolien codé +1 ; votes PE 2035 (-1) ; baisses de taxes sur l'énergie codées -1
sur la taxe carbone ; contrats pour différence codés +1 sur le marché européen ; seuil « fortement » des places de
prison (+2 seulement pour des dizaines de milliers de places, donc RN, Renaissance, Attal à +1) ; PS -1 (et non
-2) sur les mineurs ; MoDem -1 sur les mineurs (oratrice 2026 contre programme 2024) ; PS +1 et Glucksmann 0 sur
le cannabis (renvoi à une convention citoyenne) ; tribune LR à +1 sur les réacteurs.

**Votes peu représentatifs** : scrutin 8859 (105 votants sur 574 ; Horizons 3, UDR 2, GDR 2) ; scrutin 5065
(Horizons 2, DEM 5) ; scrutin 1243 (PCF : 1 votant) ; UDR codé sur très peu de votants en énergie.

**Données** : charge d'intérêts 2025 à 65,7 Md€ (AN) contre 64,7 Md€ (Insee) selon le périmètre ;
l'indicateur `reference_budget_etat` est un montant voté (LFI 2026), pas exécuté ; rupture de série des effectifs
depuis 2020 ; coût du système électrique 2060 fondé sur RTE 2021 (avant la hausse des devis EPR2) ; aucune valeur
de la composante carbone après 2018.

**Actualité** : adoption définitive du PLF 2027 et motions de censure non publiées au 17/12/2026 (contextes des
questions finances à relire après le 18/12) ; 12 des 19 programmes sont partiels ; une primaire de la droite et du
centre (Retailleau, Lisnard, Attal) est évoquée ; le nombre de déclarés varie selon les sources (34 à 41).

**Divers** : la position `parti_ps` de `energie_nouveaux_reacteurs` est `a_verifier` sans source ni date (seul
cas signalé par `check-sources`) ; `finances_effectifs_fp` cite `justice_places_prison` dans `arbitrage_avec`
sans réciproque ; 8 sources de contexte gardées sans être citées (le schéma n'a pas de champ « sources du
contexte »).

## 5. Ce qui reste à faire

- **55 positions `a_verifier`** et **176 `non_positionne`** (voir §2.5 et la liste de `npm run check-sources`).
  Priorité : les cases non positionnées faute de quota de recherche (énergie), puis Glucksmann, Le Pen (plans
  thématiques à venir), Retailleau (thèmes « Justice » et « Sécurité » « À venir »), PS, PCF, UDR.
- **`cout_estime`** : 0 / 16 (CAE Focus 124 en 404, fiche France Stratégie non ouverte…).
- **Indicateurs manquants** : comparaison OCDE de l'emploi public (403), comparaisons EUDA du cannabis par pays,
  SPACE I, données SSMSI ; PPE 3 lue seulement via le débat au Sénat.
- **9 thèmes du CADRAGE non rédigés** (économie, santé, immigration, retraites, éducation, europe, logement,
  institutions, agriculture) : d'où les 14 avertissements `arbitrage_avec` vers des questions inexistantes.
- **Phase 4** : relecture indépendante (neutralité des formulations, codages à la limite, contrôles des
  sources) ; décisions de méthode du §4.
- Relancer `npm run compare-echelles` et `npm run check-sources` après chaque ajout de positions.

## 6. Liste consolidée des fichiers à télécharger ou lire à la main

Fusion de `docs/a_telecharger/*.md` (20 fichiers, toujours présents pour le détail : ce qu'il faut lire mot pour
mot, et pour quel champ). Classement par impact sur le score. Tant qu'un document n'est pas lu, la donnée reste
absente, `a_verifier` ou `non_positionne`.

### 6.1 Programmes et déclarations des entités (positions)

| # | Document | À lire | Entités / champs | Détail |
|---|---|---|---|---|
| 1 | Livrets suivants de R. Glucksmann (https://glucks2027.fr/) ; site du PS, projet socialiste (https://projet-socialiste.fr/, livre « Le projet socialiste ») ; contre-budget 2027 des députés PS (16/09/2026) | Déficit, dépense, impôt minimum annuel, effectifs, réacteurs (texte adopté et date), éolien, marché européen, mineurs, places de prison (numerus clausus ? page parti-socialiste.fr en 404), cannabis (date d'adoption) | `candidat_raphael_glucksmann`, `parti_ps` (≈ 15 cases) | finances, positions_finances_*, positions_energie_*, positions_justice_* |
| 2 | Plans thématiques de M. Le Pen (https://marinelepen.com/actualites) ; site du RN (protection anti-robot) ; tribune L'Opinion du 01/10/2026 et conférence du 06/10/2026 ; annexes du contre-budget RN ; déclaration du 28/10/2025 sur la « taxe Zucman » ; communiqué « 2035 : l'interdiction totale du thermique est en train de tomber » ; programme RN législatives 2024 en version officielle ; France Inter 10/07/2023 (Bardella, cannabis) | Déficit sous 3 %, impôt plancher, effectifs, éolien, 2035, justice (prisons, aménagements, peines planchers), cannabis | `parti_rn`, `candidat_marine_le_pen` | registre, finances, positions_* |
| 3 | Thèmes « Justice » et « Sécurité » de https://www.avecretailleau.fr/projet (« À venir ») ; vidéos franceinfo 12/11/2026 et BFMTV 03/11/2026 (40 000 places) ; CNews 08/09/2026 (majorité pénale) et 01/06/2026 ; page « guerre informationnelle » (vision par ordinateur) ; site republicains.fr (cannabis) ; pacte législatif LR 2024 en version officielle | Places de prison, mineurs, aménagements, vidéo, cannabis | `candidat_bruno_retailleau`, `parti_lr` | positions_justice_*, registre |
| 4 | Sites ou déclarations de l'UDR (udr-officiel.fr ne répond pas) ; PPL Ciotti peine plancher (juin 2025) ; lettre « contre-budget » de l'UDR (JO 26/11/2025) | Toute position de parti (programme inexistant) | `parti_udr` (9 cases non positionnées) | registre, positions_* |
| 5 | Programme propre des Écologistes (lesecologistes.fr, livrets thématiques) ; programme de M. Tondelier cité par un comparateur | Déficit, places de prison (moratoire ?), taxe carbone, mineurs | `parti_ecologistes` | registre, positions_* |
| 6 | PCF : plan climat « Empreinte 2050 » (http://23.pcf.fr/…/20231106-pcf-plan_climat-empreinte_2050.pdf, 503), textes de congrès sur les EPR2, propositions fiscales de F. Roussel, fonction d'I. Brossat et d'I. Zamichiei ; BFM Politique 08/06/2025 (Roussel, peines planchers) | 2035, réacteurs, dépense, impôt plancher, mineurs | `parti_pcf`, `candidat_fabien_roussel` | positions_* |
| 7 | MoDem : position propre 2027 (mouvementdemocrate.fr) ; annonce Bayrou de juillet 2025 (info.gouv.fr, 403) | Déficit, mineurs, vidéo | `parti_modem` | positions_* |
| 8 | Horizons : document du parti (et non de la campagne) reprenant les mesures de Philippe ; plans détaillés de Philippe (éolien) | Places de prison, éolien, déficit | `parti_horizons`, `candidat_edouard_philippe` | positions_* |
| 9 | É. Zemmour : programme 2022 archivé (images), programme Reconquête, articles La Gazette des communes et qz.com (403) | Impôts de production (30 Md€ ?), effectifs (800 000 postes ?), énergie | `candidat_eric_zemmour` | finances, positions_* |
| 10 | Déclarations datées (énergie : quota de recherche épuisé) d'Attal, Philippe, Glucksmann, Lisnard, Polony, Batho ; responsables de PS, LR, MoDem, Horizons, PCF, UDR, LFI sur la taxe carbone / ETS 2 | Marché européen, taxe carbone | nombreuses entités | positions_energie_marche_europeen, positions_energie_taxe_carbone |
| 11 | N. Polony : livres « Économie », « Justice » (en rédaction) ; page carburants | Impôts de production, impôt plancher, taxe carbone, aménagements | `candidat_natacha_polony` | positions_* |
| 12 | D. Lisnard : X 26/10/2026, YouTube, livrets Nouvelle Énergie, lisnard2027.fr | Éolien, taxe carbone (« taxation totale constante »), vidéo, date impôts de production | `candidat_david_lisnard` | positions_* |
| 13 | J. Branco (https://ruches.org/le-projet) : sens de « CET », référendum drogues contre monopoles d'État | Impôts de production, cannabis | `candidat_juan_branco` | positions_* |
| 14 | N. Arthaud (brochure LO été 2026), A. Kazib, Équinoxe (contre-budget et chiffrage « en cours ») | Impôts de production, déficit | candidats correspondants | positions_finances_* |
| 15 | Livre complet *L'Avenir en commun* ; https://melenchon2027.fr/?p=26660 | Aménagement des courtes peines ; reconnaissance faciale / analyse algorithmique | `candidat_jean_luc_melenchon`, `parti_lfi` | positions_justice_* |
| 16 | Programme de D. de Villepin, proposition 4 (carburants) ; éolien | Décision de codage taxe carbone ; mention de l'éolien | `candidat_dominique_de_villepin` | positions_energie_* |

### 6.2 Registre (candidatures)

| # | Document | À lire | Pour |
|---|---|---|---|
| 17 | Le Monde, 16/07/2026 (paywall) : déclaration de B. Cazeneuve | Candidature confirmée ? (sa lettre-programme du 15/07/2026 est lue) | inclure `candidat_bernard_cazeneuve` |
| 18 | https://www.liberation.fr/politique/le-president-lr-des-hauts-de-france-xavier-bertrand-confirme-quil-sera-candidat-en-2027-20260827_PF5ERRL6GNEP7PWMY7GQ4SJDL4/ | Candidature et programme de X. Bertrand | registre |
| 19 | MEI (mei-fr.org, article RCF) ; lettre de T. Riner sur X (15/12/2026) | Programme publié ? | inclure E. Rohou, T. Riner |
| 20 | Programmes des européennes 2024 des partis du registre | URL officielles | sources complémentaires |

### 6.3 Textes officiels, votes et données (contextes, indicateurs)

| # | Document | À lire | Pour |
|---|---|---|---|
| 21 | Légifrance (403) : loi n° 2026-103 (LFI 2026 : article d'équilibre, état B, art. 11 CVAE) ; décret n° 2026-76 et **annexe PPE 3** ; loi n° 2026-798 (amende forfaitaire 500 €, art. 50 vidéo) ; CJPM L.121-5 à L.121-7 ; tarifs 2026 de l'accise sur les énergies | Montants, objectifs nucléaire/éolien, rédaction en vigueur | `finances_reference_budget_etat`, contextes énergie et justice, `energie_composante_carbone` |
| 22 | https://www.budget.gouv.fr/reperes/loi_de_finances/articles/chiffres-cles-budget-etat-2026 (anti-robot) ; https://www.assemblee-nationale.fr/dyn/17/dossiers/PLF_2027 (après le 18/12) | Recoupement de la référence budgétaire ; adoption du PLF 2027 | finances |
| 23 | CAE Focus 124 (404) ; France Stratégie, fiche impôts de production 2024 ; note IPP n° 92 ; avis HCFP-2026-5 ; Cour des comptes juin 2026 (original) ; rapport Pisani-Mahfouz 2023 | Chiffrages pour `cout_estime`, arguments, consensus | finances |
| 24 | OCDE Government at a Glance 2025, emploi public (403) | Comparaison internationale | `finances_effectifs_fonction_publique` |
| 25 | RTE, actualisation 2026 des Futurs énergétiques 2050 ; economie.gouv.fr et info.gouv.fr (PPE 3) ; tableau de bord éolien SDES T4 2023 ; métadonnées Eurostat road_eqs_esms ; rapport annuel 2026 du HCC ; fiche SECTEN 2026 (serveur indisponible, non relue à la consolidation) | Coûts actualisés, part de l'éolien 2023, rupture de série, consensus | indicateurs énergie |
| 26 | Parlement européen : relevé PV-10-2026-12-15-RCV (anti-robot), amendements A10-0315/2026 ; AN : scrutin sur l'amendement 286 au PLF 2027 (lu seulement sur datan.fr), annexe de la séance du 31/10/2025 (recoupement du scrutin 8859), 2e lecture PPL n° 1655, séance du 26/11/2026 (PPL n° 2561), scrutins sur le plafond d'emplois du PLF 2027 ; Sénat amendement II-17 (01/12/2026) | Contrôle des votes codés, votes plus récents | positions `vote` |
| 27 | EUDA (cannabis 15-34 ans par pays) ; SSMSI Interstats (mineurs mis en cause, stupéfiants) ; SPACE I 2025 ; Chiffres clés de la Justice 2017-2025 ; Sénat PPL n° 146 (cannabis) ; rapport AN n° 974 ; vie-publique.fr (RIPOST, vidéo) ; annonce du 04/02/2026 (projet de loi exécution des peines) | Comparaisons UE, séries, contextes | indicateurs et contextes justice |

## 7. Vérifications techniques

### 7.1 `npm run check-sources` (date de référence 2026-12-17, seuil 60 jours)

| Rubrique | Nombre |
|---|---|
| Positions de plus de 60 jours (sans source reconsultée) | 0 |
| Positions `a_verifier` | 55 |
| Positions `non_positionne` | 176 |
| Positions sans aucune date | 1 (`energie_nouveaux_reacteurs` / `parti_ps`, `a_verifier` sans source) |
| Sources consultées il y a plus de 60 jours | 0 |
| Questions ou candidats mis à jour il y a plus de 60 jours | 0 |
| Contenu factice | 0 |

### 7.2 `npm run compare-echelles` (rapport complet : `docs/COMPARAISON_ECHELLES.md`)

Échelle **linéaire** (utilisée par l'app) contre échelle **camp** (à l'étude : -3, -2, 0, +2, +3). Profils
**simulés** (graine 2027, 50 par type), positions vérifiées seulement ; 16 questions, 29 entités.

| Classement | Profils | Premier différent | dont sans ex æquo en tête | Spearman moyen / min |
|---|---|---|---|---|
| Candidats (19) | 200 joueurs types | 52 / 200 (26 %) | 25 / 200 (12,5 %) | 0,964 / 0,835 |
| Candidats | 29 miroirs | 0 / 28 | 0 / 28 | 0,996 / 0,979 |
| Partis (10) | 200 joueurs types | 33 / 200 (16,5 %) | 30 / 200 (15 %) | 0,941 / 0,721 |
| Partis | 29 miroirs | 1 / 28 | 0 / 28 | 0,990 / 0,927 |

Par type de joueur (candidats / partis) : uniforme 19 / 8, tranché 2 / 4, modéré 18 / 11, nuancé 13 / 10 sur 50.

Lecture : les deux échelles donnent des classements très corrélés ; le premier change surtout pour les joueurs
modérés ou aux réponses dispersées, et rarement pour les joueurs tranchés. Côté candidats, la moitié des
changements de premier viennent d'ex æquo départagés par la règle technique. Un profil miroir n'a pas de premier
calculé (28 / 29) : celui de Clara Egger, qui n'a aucune position vérifiée. Avec des candidats très inégalement
couverts (§2.6), ces chiffres sont à recalculer quand les positions manquantes seront remplies.
