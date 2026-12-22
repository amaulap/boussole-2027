# Registre des entités comparées (partis et candidats)

> **Date de la recherche : 2026-12-17.** Toutes les sources citées ont été consultées ce jour-là (ids `reg_*` dans
> `content/sources/registre.json`). Données dans `content/candidats.json`.
> Règle appliquée : **zéro invention**. Une entité n'entre dans le registre que si sa présence est prouvée par une
> source lue ; un chiffre n'est écrit que s'il a été lu (ou calculé à partir d'un fichier officiel, méthode décrite).
>
> **Mise à jour du 2026-12-22** : ajout du parti **Place publique** (`parti_place_publique`) et rattachement de
> R. Glucksmann à ce parti (et non plus au PS), sur décision de l'utilisateur du 2026-12-22 (voir § 7). Sources de
> cette mise à jour : ids `l1pp_*` dans `content/sources/lot1_place_publique.json`, consultées le 2026-12-22.

## 1. Périmètre validé

« Tous les partis représentés à l'Assemblée nationale, plus ceux qui se présentent [à la présidentielle 2027] et ont un
programme » (cadrage, décision n° 4 du 2026-12-17).

Mise en œuvre :

1. **Partis** : un parti par groupe politique de l'Assemblée nationale, celui qui structure le groupe (voir § 3).
2. **Candidats** : toute personne **déclarée** au 2026-12-17 qui a **un programme publié** (même partiel : premières
   propositions, livrets, plans thématiques), ou dont le parti est dans le registre.
3. Les **pressentis** et les déclarés **sans programme** ne sont pas inclus ; ils sont listés au § 5 avec la raison.

## 2. Méthode

- **Composition de l'Assemblée** : tableau officiel des effectifs (`reg_an_effectifs_groupes`) et journal des
  modifications 2026 (`reg_an_modifications_groupes_2026`, dernière modification le 9 décembre 2026, JO du
  10 décembre 2026). Toujours la **XVIIe législature** : aucune dissolution depuis 2024.
- **Lien groupe → parti** : fichier open data officiel AMO10 de l'Assemblée (`reg_an_opendata_deputes_organes`, fichier
  du 17 décembre 2026). Pour chaque député en exercice, j'ai croisé son groupe (organe `GP`) et son **parti de
  rattachement financier** (organe `PARPOL`, déclaration annuelle du député pour le financement public des partis).
  Les décomptes du § 3 sont **calculés** à partir de ce fichier (comptage simple, script non versé au dépôt).
  Limite : le rattachement financier n'est pas l'adhésion. Les députés Renaissance et MoDem sont rattachés à la
  structure de financement commune « Ensemble ! (majorité présidentielle) » ; pour ces deux groupes, le lien est
  pris sur le site du parti (`reg_renaissance_le_parti`, `reg_modem_accueil`).
- **Candidatures** : liste franceinfo « 37 candidats au 03/12/2026 » (`reg_presse_franceinfo_candidats_2027`),
  complétée par l'actualité postérieure (accord Écologistes–LFI du 13 décembre 2026). Piste de recherche (non citée
  comme source) : la page Wikipédia « Candidatures à l'élection présidentielle française de 2027 » et le jeu de
  données « Swipe Your President » sur data.gouv.fr (relevé du 14 décembre 2026), dont **chaque lien a été
  ré-ouvert** : seule la page officielle du programme est citée.
- **Programmes** : page officielle de chaque programme ouverte et lue le 2026-12-17 (sites de campagne ou de parti).
  Même recherche pour chaque déclaré : site officiel + recherche web « programme présidentielle 2027 ».

## 3. Assemblée nationale au 2026-12-17

Effectifs lus sur `reg_an_effectifs_groupes` (membres + apparentés = total) ; colonne « rattachement » calculée sur
le fichier AMO10 (députés du groupe, membres et apparentés, dont le parti de rattachement financier est le parti
retenu).

| Groupe (nom officiel) | Total | Parti retenu (id) | Rattachement financier au parti retenu (AMO10) |
|---|---|---|---|
| Rassemblement National | 120 | Rassemblement national (`parti_rn`) | 119 sur 120 |
| Ensemble pour la République | 89 | Renaissance (`parti_renaissance`) | 82 sur 89 à « Ensemble ! » (structure commune) ; lien par le site de Renaissance |
| La France insoumise - Nouveau Front Populaire | 70 | La France insoumise (`parti_lfi`) | 66 sur 70 |
| Socialistes et apparentés | 67 | Parti socialiste (`parti_ps`) | 62 sur 67 |
| Droite Républicaine | 47 | Les Républicains (`parti_lr`) | 42 sur 47 |
| Écologiste et Social | 39 | Les Écologistes (`parti_ecologistes`) | 30 sur 39 (6 autres rattachés au PCF) |
| Les Démocrates | 37 | Mouvement démocrate (`parti_modem`) | 35 sur 37 à « Ensemble ! » ; lien par le site du MoDem |
| Horizons & Indépendants | 35 | Horizons (`parti_horizons`) | 34 sur 35 |
| Libertés, Indépendants, Outre-mer et Territoires | 24 | **aucun** (groupe exclu, voir § 5) | 13 Régions et peuples solidaires, 7 UDI, 4 autres |
| Gauche Démocrate et Républicaine | 17 | Parti communiste français (`parti_pcf`) | 10 sur 17 (les autres : partis ultramarins, RPS, non rattaché) |
| Union des droites pour la République | 17 | Union des droites pour la République (`parti_udr`) | 16 sur 17 |
| Non-inscrits | 12 | — (pas de groupe) | — |

Sièges : 574 pourvus, 3 vacants, 577 au total (`reg_an_effectifs_groupes`).

## 4. Entités retenues (30 depuis le 2026-12-22 ; 29 au 2026-12-17)

Statut « déclaré » daté par `reg_presse_franceinfo_candidats_2027` (liste au 03/12/2026), sauf mention.
« Programme » = état au 2026-12-17 tel qu'écrit sur la page officielle.

### Partis (11 depuis le 2026-12-22 ; 10 au 2026-12-17)

| id | Nom | Groupe AN | Programme 2027 propre au parti | Programme 2024 en ligne |
|---|---|---|---|---|
| `parti_rn` | Rassemblement national | Rassemblement National | non (celui de la candidate, plans thématiques) | à télécharger (voir `a_telecharger/registre.md`) |
| `parti_renaissance` | Renaissance | Ensemble pour la République | non (celui du candidat) | oui, Ensemble 2024 (`reg_prog_ensemble_legislatives_2024`) |
| `parti_lfi` | La France insoumise | La France insoumise - Nouveau Front Populaire | oui, L'Avenir en commun (`reg_prog_melenchon_2027`) | oui, NFP 2024 (`reg_prog_nfp_legislatives_2024`) |
| `parti_ps` | Parti socialiste | Socialistes et apparentés | non (soutient R. Glucksmann) | oui, NFP 2024 |
| `parti_lr` | Les Républicains | Droite Républicaine | non (celui du candidat) | à télécharger |
| `parti_ecologistes` | Les Écologistes | Écologiste et Social | non trouvé ; soutiennent J.-L. Mélenchon depuis le 13/12/2026 (`reg_presse_lcp_ecologistes_lfi`) | oui, NFP 2024 |
| `parti_modem` | Mouvement démocrate (MoDem) | Les Démocrates | non trouvé ; aucun candidat MoDem déclaré | oui, Ensemble 2024 |
| `parti_horizons` | Horizons | Horizons & Indépendants | non (celui du candidat) | oui, Ensemble 2024 |
| `parti_pcf` | Parti communiste français | Gauche Démocrate et Républicaine | non (celui du candidat) | oui, NFP 2024 |
| `parti_udr` | Union des droites pour la République | Union des droites pour la République | non trouvé | à télécharger |
| `parti_place_publique` (ajouté le 2026-12-22) | Place publique | Socialistes et apparentés (ses 2 députés y sont **apparentés**) | non (celui de son co-président R. Glucksmann) ; projet du parti « Acte un » (23/06/2025, `pos_canna_placepublique_acte1`) | européennes 2024 : liste « Réveiller l'Europe » ; seule une version « facile à lire » a été ouverte (elle ne nomme pas les partis) : programme complet non lu, caractère commun PS–Place publique non vérifié sur source officielle |

### Candidats (19)

| id | Nom | Parti (id du registre, sinon étiquette) | Programme 2027 publié | Lien (source) |
|---|---|---|---|---|
| `candidat_marine_le_pen` | Marine Le Pen | `parti_rn` | partiel : plans thématiques un par un (budget, logement, retraites, Outre-mer…) | https://marinelepen.com/actualites (`reg_prog_lepen_2027`, `reg_prog_lepen_2027_budget`) |
| `candidat_jean_luc_melenchon` | Jean-Luc Mélenchon | `parti_lfi` | oui, complet (sorti le 6/11/2026) | https://melenchon2027.fr/programme/livre (`reg_prog_melenchon_2027`) |
| `candidat_raphael_glucksmann` | Raphaël Glucksmann | `parti_place_publique` (son parti, dont il est co-président, `l1pp_pp_trombinoscope`) ; **soutenu par le PS** (`reg_presse_lcp_primaire_glucksmann`), sans que le PS soit son parti | partiel : livret 1 « Révolution écologique » (9/11/2026) ; aucun nouveau livret au 2026-12-22 | https://glucks2027.fr/revolution-ecologique/ (`reg_prog_glucksmann_2027`) |
| `candidat_gabriel_attal` | Gabriel Attal | `parti_renaissance` | partiel : « en construction », mis à jour le 12/12/2026 | https://attalpresident.fr/programme (`reg_prog_attal_2027`) |
| `candidat_edouard_philippe` | Édouard Philippe | `parti_horizons` | partiel : volume 1, mis à jour le 30/11/2026 | https://www.edouardphilippe.fr/programme (`reg_prog_philippe_2027`) |
| `candidat_bruno_retailleau` | Bruno Retailleau | `parti_lr` | partiel : projet par thèmes, justice et sécurité « à venir » | https://www.avecretailleau.fr/projet (`reg_prog_retailleau_2027`) |
| `candidat_fabien_roussel` | Fabien Roussel | `parti_pcf` | partiel : liste de propositions | https://www.fabienroussel2027.fr/pages/1rwsiNi7SAI0XvTGq0MO4N/nos-propositions (`reg_prog_roussel_2027`) |
| `candidat_nathalie_arthaud` | Nathalie Arthaud | Lutte ouvrière | oui : brochure « Présidentielle 2027 » (mai 2026) | `reg_prog_arthaud_2027` (PDF) |
| `candidat_anasse_kazib` | Anasse Kazib | Révolution permanente | partiel : premières mesures, programme « en cours d'élaboration » | https://anasse2027.fr/programme (`reg_prog_kazib_2027`) |
| `candidat_delphine_batho` | Delphine Batho | Génération écologie | partiel : 4 priorités | https://www.delphinebatho.fr/priorites/ (`reg_prog_batho_2027`) |
| `candidat_antoine_mikolajczak` | Antoine Mikolajczak | Équinoxe | partiel : 12 mesures phares + synthèse | https://parti-equinoxe.fr/programme-2027/ (`reg_prog_mikolajczak_2027`) |
| `candidat_clara_egger` | Clara Egger | Solution démocratique | oui | https://solutiondemocratique.fr/programme-presidentielle/ (`reg_prog_egger_2027`) |
| `candidat_juan_branco` | Juan Branco | Les Ruches | oui | https://ruches.org/le-projet (`reg_prog_branco_2027`) |
| `candidat_natacha_polony` | Natacha Polony | sans étiquette (« Nous sommes la France ») | partiel : 15 mesures + 2 livres thématiques | https://www.npolony.fr/projet (`reg_prog_polony_2027`) |
| `candidat_dominique_de_villepin` | Dominique de Villepin | La France humaniste | oui : 258 propositions | https://lafrancehumaniste.fr/programme/reussir-a-nouveau/ (`reg_prog_villepin_2027`) |
| `candidat_david_lisnard` | David Lisnard | Nouvelle Énergie | oui | https://www.unenouvelleenergie.fr/notre-programme/ (`reg_prog_lisnard_2027`) |
| `candidat_nicolas_dupont_aignan` | Nicolas Dupont-Aignan | Debout la France | partiel : projet du parti en cours d'actualisation pour 2027 | https://www.debout-la-france.fr/notre-projet/ (`reg_prog_dupont_aignan_2027`) |
| `candidat_florian_philippot` | Florian Philippot | Les Patriotes | oui : « Projet pour la France 2026 v2 » | https://les-patriotes.fr/projetpourlafrance/ (`reg_prog_philippot_2027`) |
| `candidat_eric_zemmour` | Éric Zemmour | Reconquête | partiel : 5 priorités | https://www.ericzemmour.fr/priorites (`reg_prog_zemmour_2027`) |

Notes pour les agents « positions » :

- Les 7 candidats rattachés à un parti du registre ont **tous un programme propre** : leurs positions viennent de ce
  programme ; `via_parti: true` ne sert que si leur programme ne traite pas la question et que le parti a une
  position sourcée (étiquetée comme telle).
- ~~R. Glucksmann est rattaché à `parti_ps` parce que le PS le soutient~~ (état du 2026-12-17). **Depuis le
  2026-12-22**, R. Glucksmann est rattaché à `parti_place_publique`, son propre parti. Le PS le soutient pour la
  présidentielle (`reg_presse_lcp_primaire_glucksmann` : « le candidat qui sera soutenu par le Parti socialiste et
  Place publique ») mais n'est pas son parti : **aucune position du PS ne doit lui être attribuée « via parti »**
  (décision de l'utilisateur du 2026-12-22, voir § 7).
- Un programme partiel ne permet pas de conclure qu'un candidat « ne se positionne pas » : sans source, statut
  `non_positionne`, jamais de déduction.

## 5. Entités exclues et pourquoi

### Groupe et partis de l'Assemblée non retenus

- **Groupe LIOT** (Libertés, Indépendants, Outre-mer et Territoires, 24 députés) : groupe composé de plusieurs partis
  (rattachements financiers : 13 Régions et peuples solidaires, 7 UDI, et 4 autres), sans parti qui le structure ni
  candidat commun trouvé. **Exclu** ; à reconsidérer si l'utilisateur le souhaite.
- **Partis représentés sans groupe propre** (rattachement financier de quelques députés, AMO10) : Régions et peuples
  solidaires (RPS, fédération de partis régionalistes), UDI, Alliance centriste, partis ultramarins (Péyi-A, Pour la
  Réunion, Tapura Huiraatira…), Debout la France (1 non-inscrit). **Non retenus comme partis** : pas de groupe, et
  aucune candidature présidentielle propre trouvée, sauf Debout la France, présent via son candidat
  N. Dupont-Aignan. Choix à valider par l'utilisateur (règle « un parti par groupe »).
- **Non-inscrits** (12) : pas de groupe, donc pas d'entité.

### Déclarés (liste franceinfo au 03/12/2026) sans programme 2027 trouvé

| Personne | Étiquette (franceinfo) | Constat au 2026-12-17 |
|---|---|---|
| François Asselineau | Union populaire républicaine | Site officiel (upr.fr/notre-programme) : « Notre programme présidentiel 2027 sera publié prochainement. En cours d'élaboration » |
| Selma Labib | NPA-Révolutionnaires | aucun programme trouvé sur npa-revolutionnaires.org (communiqué de candidature du 17 juin seulement) |
| Mira Markovic | Parti animaliste | site du parti : annonce de la candidature, programmes des législatives seulement |
| Erwan Rohou | Mouvement écologiste indépendant | un programme en « 10 points » serait cité par RCF (extrait de recherche, article non lu), introuvable sur le site du MEI |
| Olivier Becht | Centre | aucun programme trouvé |
| Gilles Platret | Droite | aucun programme trouvé |
| Teddy Riner | Divers | aucun programme ; une « lettre » de priorités publiée sur X le 15/12/2026 selon la presse (non lue) |
| Jean Lassalle | Résistons | statut contesté (déclaré pour franceinfo, pressenti pour d'autres) ; aucun programme 2027 trouvé |
| Francis Lalanne, Augustin Billetdoux, Joël Chevé, Christian Collovati, Jean-François Legendre, Benoît Mathieu, Manolo Mlekuz, Sylvain Pierre Durif, Serge Tinland | Divers / petits mouvements | aucun programme trouvé |

### Retirés ou ralliés

- **Marine Tondelier** (Les Écologistes) : encore dans la liste franceinfo du 03/12/2026, mais les adhérents des
  Écologistes ont approuvé le 13/12/2026 l'accord avec LFI et elle fait campagne pour J.-L. Mélenchon
  (`reg_presse_lcp_ecologistes_lfi`). Non incluse.
- Retirés selon franceinfo : Clémentine Autain, Karim Bouamrane, Olivier Faure, Jérôme Guedj, Lydie Massard,
  Emmanuel Maurel, Ségolène Royal, François Ruffin.

### Pressentis (non inclus)

- **Bernard Cazeneuve** (La Convention) : a publié une « lettre aux Français » datée du 15 juillet 2026 (86 pages,
  avec une partie « Les propositions de Bernard Cazeneuve »), mais son statut de candidat n'est **pas établi** : absent
  de la liste franceinfo, presse contradictoire, article du Monde inaccessible (voir `a_telecharger/registre.md`).
- **Xavier Bertrand** (Nous France / LR) : présenté comme déclaré par certaines sources, absent de la liste
  franceinfo ; aucun programme trouvé ; LR soutient B. Retailleau. Non inclus.
- Autres noms cités par la presse comme possibles (pistes, non vérifiés un par un) : Jean-Noël Barrot, Aurore Bergé,
  Thierry Breton, François Hollande, Matthieu Pigasse, Philippe de Villiers.

## 6. Incertitudes

1. **Liste des déclarés** : les décomptes de la presse divergent (franceinfo : 37 au 03/12 ; d'autres sites : 34 à 41).
   La liste officielle n'existera qu'après le contrôle des parrainages par le Conseil constitutionnel.
2. **Programmes partiels** : 12 des 19 candidats n'ont publié qu'une partie de leur programme ; le registre doit être
   revu à chaque nouvelle publication (et `date_maj` mise à jour).
3. **Rattachement financier ≠ adhésion** : le décompte AMO10 sert à identifier le parti structurant de chaque groupe,
   pas à compter les adhérents.
4. **Les Écologistes** : programme 2027 propre non trouvé ; leurs positions pourront venir du programme NFP 2024 ou
   de leurs déclarations, étiquetées comme telles.
5. **Primaire de la droite et du centre** : piste non vérifiée (citée par Wikipédia d'après La Croix, article non lu) ;
   si elle a lieu, des candidatures pourraient se retirer. À surveiller.
6. **Programmes 2024 du RN, de LR et de l'UDR** : non trouvés sur un site officiel (voir `a_telecharger/registre.md`).

## 7. Ajout de Place publique (2026-12-22)

**Décision de l'utilisateur (2026-12-22)** : un candidat silencieux sur une question reçoit la position de **son**
parti (`via_parti`), jamais celle d'un parti qui le soutient sans être le sien. Le parti de R. Glucksmann est Place
publique, pas le PS. Le programme d'un dirigeant vaut pour son parti.

Entité ajoutée dans `content/candidats.json` :

| Champ | Valeur | Justification (sources lues le 2026-12-22) |
|---|---|---|
| `id` / `nom` | `parti_place_publique` / Place publique | nom officiel du parti sur https://place-publique.eu (`l1pp_pp_trombinoscope`) |
| `groupe_an` | Socialistes et apparentés | les deux députés du parti (Aurélien Rousseau, 7e des Yvelines ; Sacha Houlié, 2e de la Vienne : `l1pp_pp_nos_elus`) sont « Apparenté au groupe » Socialistes et apparentés sur leurs fiches officielles (`l1pp_an_depute_rousseau`, `l1pp_an_depute_houlie`) |
| `statut_declaration` | `sans_objet` | entité de type parti |
| `date_maj` | 2026-12-22 | |

Lien Glucksmann → Place publique : la page « Notre organisation » du parti (`l1pp_pp_trombinoscope`) le présente
comme « Co-Président » (avec Aurore Lalucq, co-présidente) ; sa lettre de candidature du 25 août 2026, publiée sur le
site du parti, est signée « Raphaël Glucksmann, Co-Président ». `candidat_raphael_glucksmann.parti_id` passe de
`parti_ps` à `parti_place_publique` (seule modification de sa fiche).

Points d'attention :

- **Groupe partagé avec le PS** : le groupe Socialistes et apparentés reste celui du PS (`parti_ps`, 62 rattachements
  financiers sur 67). Les deux députés de Place publique n'en sont qu'apparentés, et leurs rattachements financiers
  sont le PS (A. Rousseau) et Régions et peuples solidaires (S. Houlié) : le décompte AMO10 du § 3 ne permet pas de
  repérer Place publique. Conséquence de méthode : une intervention de l'orateur du groupe socialiste vaut déclaration
  du **PS**, pas de Place publique ; les positions de Place publique viennent de ses propres textes (projet « Acte
  un », 23/06/2025), du programme de son co-président et des votes de ses 3 eurodéputés (R. Glucksmann, A. Lalucq,
  T. Pellerin-Carlin).
- **Règle « un parti par groupe » (§ 1)** : Place publique est ajouté par décision explicite de l'utilisateur (parti du
  candidat), en exception à cette règle ; le parti a aussi 2 sénateurs (B. Jomier, G. Blanc).
- **Soutien du PS** : conservé comme information (tableau des candidats, § 4) ; il ne crée aucun lien `parti_id`.
- **Positions** : les 16 positions du parti (et la mise à jour de celles de R. Glucksmann) sont proposées dans
  `staging/place_publique.json`, à intégrer dans `content/questions/*.json` ; tant qu'elles ne sont pas intégrées,
  `npm run validate-content` signale une position manquante pour `parti_place_publique` sur chaque question.
