# Boussole 2027 — Phase 1 : Cadrage

> Statut : **validé le 2026-12-17** (avec les décisions de la section 4). Rédigé le 2026-12-17.
> Ce document ne contient **aucun chiffre ni aucune position de candidat** : ils seront recherchés et sourcés en phase 3.
> Les organismes cités dans « Indicateurs envisagés » sont des **pistes de source**, pas des sources vérifiées.

---

## 1. Critères utilisés pour choisir les questions

1. **Discriminante** : la question doit séparer les candidats. Une question où tout le monde dit « oui » (ex. « faut-il plus de médecins ? ») n'aide pas à se positionner : elle est écartée.
2. **Une seule dimension** : l'échelle -2 … +2 doit avoir un sens clair. Pas de question double (« faut-il X et Y ? »).
3. **Acceptable par tous les camps** : vocabulaire administratif ou juridique plutôt que militant (« titres de séjour délivrés » plutôt que « submersion » ou « accueil »).
4. **Documentable** : il existe au moins un indicateur public et, si possible, un vote parlementaire récent.
5. **Pas de chiffre dans l'intitulé** quand ce chiffre peut évoluer ou être contesté ; le chiffre va dans le tableau de bord, sourcé.

Convention : `+2` = fortement pour la mesure telle que formulée, `-2` = fortement contre.

---

## 2. Thèmes proposés

Les 10 thèmes du cahier des charges, plus **2 thèmes optionnels** à arbitrer (section 4).

| # | id | Thème | Nb questions | Prototype (phase 3) |
|---|---|---|---|---|
| 1 | `finances` | Finances publiques | 5 | ✅ |
| 2 | `energie` | Énergie & climat | 5 | ✅ |
| 3 | `justice` | Justice & sécurité | 6 | ✅ |
| 4 | `economie` | Économie, travail & commerce | 5 | |
| 5 | `sante` | Santé | 5 | |
| 6 | `immigration` | Immigration | 5 | |
| 7 | `retraites` | Retraites & protection sociale | 5 | |
| 8 | `education` | Éducation | 5 | |
| 9 | `europe` | Europe, défense & international | 6 | |
| 10 | `logement` | Logement | 5 (+1 après le prototype) | |
| 11 | `institutions` | Institutions & démocratie | 6 | |
| 12 | `agriculture` | Agriculture & alimentation | 5 | |

Total : **63 questions** (dont 16 pour le prototype). La liste n'est pas plafonnée : on ajoutera des questions tant qu'elles sont entièrement sourcées et vérifiées.

---

## 3. Questions par thème

Colonnes :
- **Intitulé** : formulation proposée.
- **Indicateurs envisagés** : ce qu'on cherchera à afficher, et où.
- **Votes / sources de positions** : pistes pour sourcer les positions (programmes, votes).
- **Tension avec** : alimente `arbitrage_avec` et le détecteur de cohérence.
- 🎯 = candidate pour le mini-jeu d'estimation.

### 3.1 Finances publiques (`finances`) — prototype

| id | Intitulé | Indicateurs envisagés | Votes / sources de positions | Tension avec |
|---|---|---|---|---|
| `finances_deficit_3pct` | Faut-il ramener le déficit public sous 3 % du PIB d'ici la fin du prochain quinquennat ? | Déficit et dette publics en % du PIB (INSEE, comptes nationaux) 🎯 ; charge de la dette (budget.gouv.fr / Cour des comptes) ; comparaison UE (Eurostat) | Programmes ; votes sur les lois de finances | toutes les questions à `cout_estime` |
| `finances_depense_publique` | Faut-il baisser le niveau global de la dépense publique (en part du PIB) ? | Dépense publique en % du PIB (INSEE) ; répartition par fonction (Eurostat COFOG) ; comparaison UE | Programmes | `sante_*`, `europe_defense_budget`, `education_effectifs_classe` |
| `finances_impot_hauts_patrimoines` | Faut-il instaurer un impôt minimum sur les plus grands patrimoines ? | Concentration du patrimoine (INSEE) ; rendements estimés (CPO, IPP, Conseil d'analyse économique) — **projections** à étiqueter | Vote AN 2025 sur la proposition de loi dite « taxe Zucman » (à confirmer) ; programmes | `finances_deficit_3pct` |
| `finances_impots_production` | Faut-il poursuivre la baisse des impôts de production pesant sur les entreprises ? | Impôts de production en % du PIB (INSEE / Conseil d'analyse économique) ; comparaison UE (Eurostat) | Votes sur la CVAE dans les lois de finances | `finances_deficit_3pct` |
| `finances_effectifs_fp` | Faut-il réduire les effectifs de la fonction publique ? | Effectifs des trois versants (DGAFP, rapport annuel) 🎯 ; emploi public par habitant (OCDE) | Programmes | `sante_*`, `education_effectifs_classe`, `justice_*` |

### 3.2 Énergie & climat (`energie`) — prototype

| id | Intitulé | Indicateurs envisagés | Votes / sources de positions | Tension avec |
|---|---|---|---|---|
| `energie_nouveaux_reacteurs` | Faut-il construire de nouveaux réacteurs nucléaires ? | Mix de production électrique (RTE, bilan électrique) 🎯 ; coûts estimés EPR2 (Cour des comptes) — **projection** ; scénarios « Futurs énergétiques 2050 » (RTE) | Vote de la loi d'accélération du nucléaire (2023) ; programmes | `finances_deficit_3pct`, `energie_eolien_terrestre` |
| `energie_eolien_terrestre` | Faut-il poursuivre le développement de l'éolien terrestre ? | Puissance installée et production (RTE / SDES) ; objectifs de la PPE | Programmes (certains proposent un moratoire) ; débats PPE 3 | `energie_nouveaux_reacteurs` |
| `energie_marche_europeen` | Faut-il que la France fixe ses prix de l'électricité en dehors du marché européen ? | Prix de détail (CRE, observatoire) ; échanges transfrontaliers (RTE) ; comparaison prix ménages (Eurostat) | Programmes ; votes PE sur la réforme du marché de l'électricité (2024) | `europe_primaute_droit` |
| `energie_taxe_carbone` | Faut-il reprendre la hausse progressive de la taxe carbone ? | Émissions territoriales (CITEPA / Haut Conseil pour le climat) 🎯 ; recettes de la composante carbone (budget.gouv.fr) | Programmes | `finances_deficit_3pct` |
| `energie_thermique_2035` | Faut-il maintenir l'objectif européen de fin de vente des voitures neuves émettant du CO₂ en 2035 ? | Émissions des transports (CITEPA) ; part des ventes de véhicules électriques (SDES) | Vote PE 2023 sur le règlement CO₂ voitures ; révision en cours (**statut à vérifier**) | `economie_*` |

### 3.3 Justice & sécurité (`justice`) — prototype

| id | Intitulé | Indicateurs envisagés | Votes / sources de positions | Tension avec |
|---|---|---|---|---|
| `justice_places_prison` | Faut-il augmenter fortement le nombre de places de prison ? | Taux d'occupation, nombre de places (ministère de la Justice, statistiques mensuelles) ; coût journalier d'un détenu 🎯 ; récidive (SSER) ; comparaison Conseil de l'Europe (SPACE I) | Programmes ; votes sur la loi de programmation Justice 2023-2027 | `finances_deficit_3pct`, `justice_alternatives_incarceration` |
| `justice_alternatives_incarceration` | Faut-il privilégier les peines alternatives (bracelet, travail d'intérêt général) à la prison pour les courtes peines ? | Part des courtes peines ; taux de récidive selon le type de peine (ministère de la Justice) | Loi de programmation Justice 2019 (bloc peine) ; programmes | `justice_places_prison`, `justice_peines_planchers` |
| `justice_peines_planchers` | Faut-il instaurer des peines minimales obligatoires pour certains délits ? | Évaluation des peines planchers 2007-2014 (ministère de la Justice / études) ; condamnations (SSER) | Votes sur des propositions de loi récentes (à identifier) ; programmes | `justice_alternatives_incarceration` |
| `justice_mineurs` | Faut-il réduire l'atténuation de peine liée à la minorité pour les 16-18 ans auteurs des faits les plus graves ? | Mineurs mis en cause (SSMSI) ; mesures prononcées (SSER) 🎯 | Loi « Attal » sur la justice des mineurs (2025) et décision du Conseil constitutionnel ; programmes | — |
| `justice_videosurveillance_algo` | Faut-il autoriser durablement la vidéosurveillance algorithmique dans l'espace public ? | Rapport d'évaluation de l'expérimentation JO 2024 (comité d'évaluation) ; avis CNIL | Votes sur la prolongation de l'expérimentation (loi transports 2025, à confirmer) | — |
| `justice_cannabis` | Faut-il légaliser la vente de cannabis récréatif sous contrôle de l'État ? | Usage (OFDT) 🎯 ; interpellations pour usage (SSMSI) ; comparaisons (Observatoire européen des drogues) | Programmes ; propositions de loi | — |

### 3.4 Économie, travail & commerce (`economie`)

| id | Intitulé | Indicateurs envisagés | Tension avec |
|---|---|---|---|
| `economie_mercosur` | Faut-il que la France s'oppose à l'accord de libre-échange UE-Mercosur ? | Solde commercial agricole (Douanes) ; études d'impact (Commission, CEPII) | `europe_*` |
| `economie_smic` | Faut-il augmenter le SMIC au-delà de sa revalorisation automatique ? | SMIC et salaire médian (INSEE) ; rapport du groupe d'experts SMIC 🎯 | `finances_impots_production` |
| `economie_aides_conditionnees` | Faut-il conditionner les aides publiques aux entreprises à des engagements (emploi, localisation, climat) ? | Montant des aides publiques aux entreprises (rapport commission d'enquête Sénat 2025) 🎯 | `finances_deficit_3pct` |
| `economie_assurance_chomage` | Faut-il durcir les conditions d'indemnisation du chômage ? | Taux de chômage (INSEE) ; durée et taux de couverture (Unédic, DARES) | `retraites_rsa_activite` |
| `economie_preference_europeenne` | Faut-il réserver une part de la commande publique aux entreprises produisant en Europe ? | Commande publique (OECP) ; part de l'industrie dans la valeur ajoutée (INSEE / Eurostat) | `economie_mercosur` |

### 3.5 Santé (`sante`)

| id | Intitulé | Indicateurs envisagés | Tension avec |
|---|---|---|---|
| `sante_regulation_installation` | Faut-il réguler l'installation des médecins dans les zones déjà bien dotées ? | Accessibilité potentielle localisée (DREES) ; densité médicale (CNOM / OCDE) 🎯 — **vote AN 2025 sur la PPL « Garot »** | — |
| `sante_franchises` | Faut-il augmenter les franchises médicales payées par les patients ? | Reste à charge (DREES, comptes de la santé) ; comparaison OCDE | `finances_deficit_3pct` |
| `sante_aide_a_mourir` | Faut-il légaliser une aide à mourir strictement encadrée ? | Données des pays l'ayant légalisée (rapports officiels Belgique, Pays-Bas, Oregon) ; avis CCNE — **question de valeur** ; votes AN 2025 | — |
| `sante_ars` | Faut-il supprimer les agences régionales de santé et en transférer les missions ? | Rapports Cour des comptes / IGAS sur les ARS | — |
| `sante_lits_hopital` | Faut-il rouvrir des lits d'hôpital, quitte à augmenter la dépense de l'Assurance maladie ? | Lits et places (DREES, SAE) 🎯 ; comparaison OCDE ; ONDAM | `finances_depense_publique` |

> Note : `sante_lits_hopital` risque d'être peu discriminante (cf. critère 1). À garder seulement si les programmes divergent réellement.

### 3.6 Immigration (`immigration`)

| id | Intitulé | Indicateurs envisagés | Tension avec |
|---|---|---|---|
| `immigration_titres_sejour` | Faut-il réduire le nombre de premiers titres de séjour délivrés chaque année ? | Premiers titres par motif (DGEF) 🎯 ; comparaison UE (Eurostat) ; taux d'emploi des immigrés (INSEE) | `economie_*` |
| `immigration_ame` | Faut-il transformer l'Aide médicale d'État en aide limitée aux soins urgents ? | Coût et bénéficiaires de l'AME (PLF, rapport Evin-Stefanini 2023) 🎯 | `sante_*` |
| `immigration_droit_du_sol` | Faut-il supprimer l'accès à la nationalité par le droit du sol ? | Acquisitions de nationalité par mode (DGEF / INSEE) | — |
| `immigration_prestations_residence` | Faut-il allonger la durée de résidence exigée des étrangers pour accéder à certaines prestations sociales ? | Décision du Conseil constitutionnel sur la loi immigration 2024 ; données CNAF | `retraites_*` |
| `immigration_regularisation_metiers_tension` | Faut-il faciliter la régularisation des travailleurs sans titre dans les métiers en tension ? | Admissions exceptionnelles au séjour (DGEF) ; liste des métiers en tension (DARES) | `immigration_titres_sejour` |

### 3.7 Retraites & protection sociale (`retraites`)

| id | Intitulé | Indicateurs envisagés | Tension avec |
|---|---|---|---|
| `retraites_age_legal` | Faut-il abaisser l'âge légal de départ par rapport à la réforme de 2023 ? | Solde projeté du système (COR, rapport annuel) — **projection** ; âge effectif de départ (DREES) ; comparaison UE (OCDE « Pensions at a Glance ») 🎯 | `finances_deficit_3pct` |
| `retraites_capitalisation` | Faut-il introduire une part obligatoire de retraite par capitalisation ? | Encours de l'épargne retraite (DREES / Banque de France) ; exemples étrangers (OCDE) | — |
| `retraites_indexation` | Faut-il faire contribuer davantage les retraités (indexation des pensions, CSG) au financement du système ? | Niveau de vie relatif des retraités (COR / INSEE) 🎯 | `finances_deficit_3pct` |
| `retraites_regime_universel` | Faut-il fusionner les régimes de retraite en un système universel ? | Nombre de régimes (DREES / COR) | — |
| `retraites_rsa_activite` | Faut-il conditionner le versement du RSA à des heures d'activité ? | Bénéficiaires du RSA (DREES) ; évaluation des expérimentations « France Travail » | `economie_assurance_chomage` |

> Point d'attention : le statut juridique de la réforme de 2023 a évolué depuis (suspension votée dans la LFSS 2026, **à vérifier**). La formulation exacte sera ajustée en phase 3 selon l'état du droit.

### 3.8 Éducation (`education`)

| id | Intitulé | Indicateurs envisagés | Tension avec |
|---|---|---|---|
| `education_groupes_niveau` | Faut-il organiser les cours de français et de mathématiques en groupes de niveau au collège ? | PISA (OCDE) ; évaluations nationales (DEPP) ; premières évaluations du dispositif | — |
| `education_effectifs_classe` | Faut-il faire de la baisse du nombre d'élèves par classe la priorité du budget de l'Éducation nationale ? | Élèves par classe (DEPP, RERS) 🎯 ; comparaison OCDE (Regards sur l'éducation) | `finances_effectifs_fp` |
| `education_prive_mixite` | Faut-il conditionner le financement public des écoles privées sous contrat à des objectifs de mixité sociale ? | IPS des établissements (DEPP) ; rapport Cour des comptes 2023 sur l'enseignement privé | — |
| `education_frais_universite` | Faut-il augmenter les frais d'inscription à l'université ? | Dépense par étudiant (DEPP) ; comparaison OCDE 🎯 | — |
| `education_uniforme` | Faut-il généraliser une tenue commune obligatoire à l'école ? | Bilan de l'expérimentation 2024-2026 (si publié) — **question de valeur** | — |

### 3.9 Europe, défense & international (`europe`)

| id | Intitulé | Indicateurs envisagés | Tension avec |
|---|---|---|---|
| `europe_defense_budget` | Faut-il augmenter le budget de la défense au-delà de la loi de programmation militaire en vigueur ? | Dépenses de défense en % du PIB (OTAN / ministère des Armées) 🎯 ; comparaison UE | `finances_deficit_3pct` |
| `europe_aide_ukraine` | Faut-il maintenir ou accroître l'aide militaire française à l'Ukraine ? | Aide par pays (Kiel Institute, Ukraine Support Tracker) ; rapports ministère des Armées | `europe_defense_budget` |
| `europe_dissuasion` | Faut-il que la dissuasion nucléaire française couvre explicitement la défense d'autres pays européens ? | Discours officiels sur la doctrine (Élysée) — essentiellement **valeur** | — |
| `europe_emprunt_commun` | Faut-il un nouvel emprunt commun européen pour financer la défense ou l'investissement ? | Plan de relance NextGenerationEU et son remboursement (Commission) ; contribution française au budget UE (PLF, annexe) 🎯 | `finances_deficit_3pct` |
| `europe_otan_commandement` | Faut-il que la France quitte le commandement intégré de l'OTAN ? | Contexte historique (1966, 2009) ; contribution française | — |
| `europe_primaute_droit` | Faut-il inscrire dans la Constitution la primauté du droit national sur le droit européen dans certains domaines ? | Jurisprudence (Conseil d'État, CJUE) — essentiellement **valeur / juridique** | `energie_marche_europeen`, `immigration_*` |

### 3.10 Logement (`logement`)

| id | Intitulé | Indicateurs envisagés | Tension avec |
|---|---|---|---|
| `logement_encadrement_loyers` | Faut-il étendre l'encadrement des loyers à davantage de villes ? | Évaluations de l'expérimentation (observatoires des loyers, ANIL) ; loyers (INSEE) | `logement_construction` |
| `logement_dpe_location` | Faut-il maintenir le calendrier d'interdiction de louer les logements les plus énergivores ? | Parc par étiquette DPE (SDES) 🎯 | `energie_*` |
| `logement_sru` | Faut-il maintenir l'obligation de logements sociaux par commune (loi SRU) ? | Bilan SRU (ministère du Logement) ; demandeurs de logement social (SNE) | — |
| `logement_zan` | Faut-il assouplir l'objectif « zéro artificialisation nette » ? | Consommation d'espaces (Observatoire de l'artificialisation, Cerema) | `energie_*` |
| `logement_meubles_touristiques` | Faut-il restreindre davantage les locations meublées de courte durée ? | Offre de meublés touristiques (INSEE / observatoires locaux) ; loi « Le Meur » 2024 | `logement_encadrement_loyers` |

> Il manque une question « construction » (`logement_construction`) référencée en tension : à formuler si vous souhaitez une 6ᵉ question (ex. « Faut-il que l'État finance directement la construction de logements sociaux à un niveau supérieur au niveau actuel ? »).

### 3.11 Institutions & démocratie (`institutions`)

| id | Intitulé | Indicateurs envisagés | Tension avec |
|---|---|---|---|
| `institutions_proportionnelle` | Faut-il élire les députés à la proportionnelle ? | Écarts voix / sièges aux législatives (ministère de l'Intérieur, résultats officiels) 🎯 ; modes de scrutin en UE | — |
| `institutions_ric` | Faut-il instaurer un référendum d'initiative citoyenne ? | Référendums organisés depuis 1958 ; RIP (Conseil constitutionnel) ; exemples étrangers | — |
| `institutions_49_3` | Faut-il supprimer ou restreindre l'usage de l'article 49.3 ? | Nombre d'utilisations par législature (Assemblée nationale / Vie-publique) 🎯 | `institutions_proportionnelle` |
| `institutions_cumul_mandats` | Faut-il autoriser à nouveau un parlementaire à exercer aussi un mandat exécutif local ? | Loi organique de 2014 ; propositions de loi récentes | — |
| `institutions_vote_blanc` | Faut-il compter le vote blanc dans les suffrages exprimés ? | Votes blancs aux dernières élections (ministère de l'Intérieur) 🎯 | — |
| `institutions_nouvelle_constitution` | Faut-il changer de Constitution (passer à une VIe République) ? | Révisions constitutionnelles depuis 1958 (Conseil constitutionnel) — essentiellement **valeur** | — |

### 3.12 Agriculture & alimentation (`agriculture`)

| id | Intitulé | Indicateurs envisagés | Tension avec |
|---|---|---|---|
| `agriculture_pesticides` | Faut-il réautoriser en France des pesticides interdits en France mais autorisés ailleurs dans l'UE ? | Ventes de produits phytosanitaires / NODU (ministère de l'Agriculture) ; avis ANSES ; décision du Conseil constitutionnel sur la loi « Duplomb » (2025, **à vérifier**) | `economie_mercosur` |
| `agriculture_prix_planchers` | Faut-il instaurer des prix minimums garantis pour les produits agricoles ? | Revenu agricole (INSEE / Agreste) 🎯 ; évaluations des lois EGalim | `economie_mercosur` |
| `agriculture_pac` | Faut-il plafonner les aides de la PAC par exploitation pour les réorienter vers les petites exploitations ? | Répartition des aides PAC (Agreste / Commission européenne) 🎯 | `europe_*` |
| `agriculture_restauration_collective` | Faut-il renforcer les obligations de produits bio ou locaux dans la restauration collective ? | Part atteinte vs objectifs EGalim (ministère de l'Agriculture) | `finances_depense_publique` |
| `agriculture_reserves_eau` | Faut-il poursuivre la construction de réserves d'eau de substitution pour l'irrigation ? | Prélèvements d'eau par usage (SDES / BNPE) ; rapports d'expertise (BRGM, Inrae) | `energie_*` |

---

## 4. Décisions prises le 2026-12-17

1. **Thèmes optionnels** : les deux sont ajoutés (Institutions & démocratie, Agriculture & alimentation).
2. **Prototype** : finances, énergie, justice.
3. **Questions consensuelles conservées** (lits d'hôpital, tenue commune à l'école, OTAN) : même si elles départagent peu, elles montrent le paysage politique « en absolu ». L'écran de résultats pourra distinguer les questions qui départagent de celles qui font consensus.
4. **Périmètre** : tous les partis représentés à l'Assemblée nationale, plus tout candidat déclaré qui a un programme publié. La liste sera établie par recherche web, datée.
5. **Connaissances après mi-2026** : complétées par recherche web, avec la date de consultation de chaque source.
6. **Logement** : 6ᵉ question (construction) à ajouter après le prototype si besoin.
7. **Nombre de questions** : non plafonné, à condition que tout soit vrai et vérifié.

---

## 4bis. Questions initialement posées (archive)

1. **Thèmes optionnels** — à ajouter ou non :
   - **Institutions & démocratie** : proportionnelle aux législatives, référendum d'initiative citoyenne, encadrement du 49.3, cumul des mandats. Très discriminant et souvent central dans les programmes.
   - **Agriculture & alimentation** : pesticides (loi « Duplomb » 2025), prix planchers, Mercosur (aujourd'hui dans Économie).
2. **Liste des 3 thèmes du prototype** : finances, énergie, justice (comme recommandé) ? Ou remplacer l'un d'eux ?
3. **Questions jugées peu discriminantes** à confirmer ou retirer : `sante_lits_hopital`, `education_uniforme`, `europe_otan_commandement`.
4. **Périmètre des candidats** (préparation phase 3) : proposition de couvrir les **partis ayant un groupe à l'Assemblée nationale** (règle objective, définie par le règlement de l'AN), plus tout candidat déclaré soutenu par l'un d'eux. La liste sera établie par recherche web datée en phase 3.

---

## 5. Points douteux / à vérifier en phase 3

- Plusieurs questions portent sur des sujets dont le **statut juridique a pu changer** après mes connaissances (mi-2026) : accord UE-Mercosur, révision de l'objectif voitures 2035, suspension de la réforme des retraites, expérimentation de la vidéosurveillance algorithmique, loi sur l'aide à mourir. Chaque contexte sera rédigé à partir de l'état du droit vérifié à la date de recherche.
- Les votes cités en « pistes » (taxe Zucman, PPL Garot, aide à mourir…) sont des souvenirs à **confirmer sur les sites de l'Assemblée et du Sénat** avant toute utilisation.
- Formulation de `finances_deficit_3pct` : le seuil de 3 % vient des traités européens (à sourcer), l'échéance « fin du quinquennat » est volontairement neutre vis-à-vis des trajectoires gouvernementales.
- La neutralité des 52 formulations sera de nouveau relue en phase 4 par un vérificateur indépendant.

---

## 6. Suite

Après votre validation : **phase 2 (squelette)** — projet Vite/React/TS dans ce dossier, schémas zod, validation du contenu au build, moteur de score testé, écrans avec données marquées `FACTICE`.
