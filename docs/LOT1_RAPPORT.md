# Boussole 2027 — Rapport d'intégration du lot 1 (2026-12-22)

Le lot 1 (avant la phase 4) comprenait 6 agents de recherche :
- Place publique : nouveau parti, rattachement de Glucksmann ;
- marché européen de l'électricité : lots A et B ;
- taxe carbone : lots A et B ;
- orateurs de groupe : relecture des 16 sources tirées d'interventions.

Il appliquait les décisions de l'utilisateur du 2026-12-22 :
- le programme du dirigeant vaut pour son parti ;
- un orateur de groupe vaut déclaration du parti, si le contexte est cité ;
- `via_parti` ne s'applique qu'au parti du candidat lui-même ; pour Glucksmann, c'est Place publique et non le PS.

Tous les comptes ci-dessous sont calculés par script sur `content/` après intégration.
Les justifications des agents (où se trouve la position dans la source, raisonnement de codage) sont archivées dans `docs/lot1/justifications_staging.json` (49 entrées). Le dossier `staging/` a été supprimé.

## 1. Contrôles

| Contrôle | Résultat |
|---|---|
| `npm run validate-content:strict` | **0 erreur**, 88 avertissements (66 positions `a_verifier`, 14 `arbitrage_avec` vers des questions non rédigées, 8 sources de contexte non citées) |
| `npx tsc -b` | OK |
| `npm test` | 20 fichiers, **297 tests réussis**, dont 13 nouveaux pour `appliquer-via-parti` |
| `npm run lint` | OK |
| `npm run build` | OK (le prebuild lance le mode strict) |
| `npm run check-sources` | 0 position de plus de 60 jours, 66 à vérifier, 157 non positionnées, 0 contenu factice |
| `npm run compare-echelles` | `docs/COMPARAISON_ECHELLES.md` régénéré (16 questions, 30 entités) |

## 2. Ce qui a changé

### 2.1 Registre

- Ajout de `parti_place_publique`. Son `groupe_an` est « Socialistes et apparentés », ses 2 députés étant apparentés au groupe socialiste.
- `candidat_raphael_glucksmann` est désormais rattaché à `parti_place_publique`, au lieu de `parti_ps`.
- Il y a maintenant 30 entités : 11 partis et 19 candidats.
- Le soutien du PS à Glucksmann reste mentionné dans `docs/REGISTRE_CANDIDATS.md` (§ 7, ajouté par l'agent Place publique).

### 2.2 Marché européen de l'électricité (`energie_marche_europeen`)

| Entité | Avant | Après | Sources principales |
|---|---|---|---|
| Parti socialiste | non positionné | **+2 vérifié (programme)** | `l1marchea_ps_projet_vivre_libres` |
| Les Républicains | non positionné | **+1 vérifié (programme)**, programme du dirigeant (mesure n° 87 de Retailleau) | `pos_eme_retailleau_mesure_87` |
| Les Écologistes | non positionné | **à vérifier** | `l1marchea_an_cion_eco_cr105_20250602` |
| UDR | non positionné | non positionné (recherche faite) | — |
| Place publique | — (nouveau) | **+1 vérifié (déclaration, Acte un)** | `pos_canna_placepublique_acte1` |
| Raphaël Glucksmann | non positionné | **+1 vérifié (déclaration, Acte un)** | `pos_canna_placepublique_acte1` |
| Gabriel Attal | non positionné | **-1 vérifié (déclaration, question au Gouvernement n° 1784, 2024)** | `l1marchea_attal_qag_1784` |
| Édouard Philippe | non positionné | **-1 vérifié, via_parti (Horizons)** | `reg_prog_ensemble_legislatives_2024` |
| Delphine Batho | non positionné | **à vérifier** | `l1marcheb_an_ce_souverainete_batho_2023` |
| Natacha Polony | non positionné | **à vérifier** | `l1marcheb_polony_cp_20261027`, `l1marcheb_polony_meeting_20261212` |
| David Lisnard | non positionné | non positionné (recherche faite) | — |
| Éric Zemmour | non positionné | **+2 vérifié (déclaration, message X du 28/09/2022)** | `l1marchea_zemmour_x_20220928` |

Arthaud, Kazib, Mikolajczak et Egger restent non positionnés. Leurs programmes ont été lus en entier, et ils ne disent rien sur le sujet.

### 2.3 Taxe carbone (`energie_taxe_carbone`)

| Entité | Avant | Après | Sources principales |
|---|---|---|---|
| La France insoumise | non positionné | **à vérifier** (plafonnement du prix à la pompe, rien sur la fiscalité) | `pos_iprod_lfi_programme_economie_ch2` |
| Parti socialiste | non positionné | **+1 vérifié (programme)** | `l1taxea_ps_projet_refaire_societe` |
| Parti communiste français | non positionné | **-1 vérifié (déclaration)** | `l1taxea_pcf_carburants_initiative`, `l1taxeb_pcf_tract_carburant` |
| UDR | non positionné | **-1 vérifié (déclaration : question au Gouvernement du 28/10/2026, groupe UDR)** | `l1taxea_an_qag_20261028_carbonnel` |
| Place publique | — (nouveau) | non positionné | — |
| Jean-Luc Mélenchon | non positionné | **à vérifier** | idem LFI |
| Fabien Roussel | non positionné | **-1 vérifié (programme)** | `pos_eme_roussel_prix_energie` |
| Nathalie Arthaud | non positionné | **-1 vérifié (déclaration, éditorial LO n° 3010)** | `l1taxeb_arthaud_lo3010_editorial` |
| Anasse Kazib | non positionné | **-1 vérifié (déclaration, programme 2022)** | `l1taxeb_kazib_programme_2022` |
| Juan Branco | non positionné | **à vérifier** | `pos_fdp_branco_la_voie_pdf` |
| Dominique de Villepin | à vérifier | **+1 vérifié (programme, proposition 4)** | `pos_enr_villepin_chapitre1` |
| Florian Philippot | non positionné | **-1 vérifié (déclaration, appel des Patriotes du 15/09/2026)** | `l1taxeb_patriotes_3_octobre_2026` |
| Clara Egger | non positionné | non positionné (source ajoutée) | — |

Restent inchangés, après une nouvelle recherche :
- non positionnés : LR, Retailleau, Horizons, Philippe, MoDem, Glucksmann, Batho ;
- à vérifier : Écologistes, Polony, Lisnard.

### 2.4 Place publique, question par question

Toutes les positions vérifiées viennent du projet « Acte un » (23/06/2025, origine `declaration`). J'ai relu le PDF le 2026-12-22 et vérifié chaque passage cité.

| Question | Place publique | Glucksmann (avant → après) |
|---|---|---|
| Nouveaux réacteurs | **+1 vérifié** | à vérifier → **+1 vérifié** |
| Éolien terrestre | **+1 vérifié** (cas limite, voir §6) | à vérifier → **+1 vérifié** |
| Marché européen | **+1 vérifié** | non positionné → **+1 vérifié** (lot B) |
| Taxe carbone | non positionné | non positionné |
| Voitures 2035 | promesse non positionnée ; **vote -1 vérifié** (Parlement européen, 15/12/2026) | vote -1 inchangé |
| Déficit sous 3 % | à vérifier | non positionné → à vérifier |
| Dépense publique | à vérifier | à vérifier (sources ajoutées) |
| Effectifs de la fonction publique | **-1 vérifié** | non positionné → **-1 vérifié** |
| Impôt minimum hauts patrimoines | à vérifier | à vérifier (sources ajoutées) |
| Impôts de production | non positionné | non positionné |
| Peines alternatives | **+1 vérifié** | non positionné → **+1 vérifié** |
| Cannabis | **0 vérifié** | 0 vérifié (inchangé) |
| Mineurs | non positionné | non positionné |
| Peines minimales | à vérifier | non positionné → à vérifier |
| Places de prison | à vérifier | non positionné → à vérifier |
| Vidéosurveillance algorithmique | non positionné | non positionné |

Les positions de Glucksmann tirées de l'Acte un sont codées comme **ses propres déclarations** (`via_parti: false`), parce qu'il co-dirige la publication. C'est le même choix qu'en phase 3 pour le cannabis. Leur texte est identique à celui du parti, donc la phase à l'aveugle les fusionne. Voir §6.

### 2.5 Copies `via_parti` (script `npm run appliquer-via-parti`)

Le nouveau script `scripts/appliquer-via-parti.ts` applique la règle à toutes les questions. Sa logique pure est testée dans `scripts/appliquer-via-parti.test.ts`, et le script est idempotent : une 2e exécution ne change rien.

- **Copies créées : 0.** Aucun candidat rattaché à un parti n'avait de promesse `non_positionne` sur une question où son parti a une promesse vérifiée.
- **Copies mises à jour : 5**, pour aligner les copies sur la promesse du parti (sources identiques, plus de `citation_courte`, ordre des champs) :
  - Philippe sur le marché européen : copie venue du staging, sources propres au candidat retirées ;
  - Le Pen sur les mineurs et les places de prison : simple remise en forme ;
  - Retailleau sur les peines planchers : la source `pos_pp_senat_rapport219_peines_planchers` est ajoutée, comme pour LR ;
  - Mélenchon sur la vidéosurveillance : simple remise en forme.
- **Avant le script**, j'ai ajouté l'amendement AN n° 41 (`pos_th35_an_amdt_41`, signé par Mme Le Pen et les députés RN) aux sources de la promesse RN sur les voitures 2035. Ainsi, la copie de Le Pen garde cette source.
- **Copies retirées : 0. Pistes « à vérifier » conservées : 0.**
- **Contrôle croisé** : aucun `via_parti` ne relie un candidat à un parti qui n'est pas le sien. Il n'y en a **aucun entre Glucksmann et le PS**.
- Il existe maintenant 9 promesses vérifiées `via_parti` : Le Pen ×3, Mélenchon ×2, Attal, Retailleau, Roussel, Philippe.

### 2.6 Sources

- Nouveaux fichiers de sources : `lot1_place_publique.json`, `lot1_marche_a.json`, `lot1_marche_b.json`, `lot1_taxe_a.json` et `lot1_taxe_b.json`. Le registre compte maintenant 291 sources.
- **Doublon fusionné** : `l1marcheb_pp_acte1` a été retiré au profit de `pos_canna_placepublique_acte1` (même URL). La note de ce dernier décrit maintenant tous les passages utilisés (p. 16-17, 48, 59-61, 85), et sa `date_consultation` est passée au 2026-12-22.
- **Sources d'orateurs précisées** (agent orateurs) : 16 sources ont été relues dans les comptes rendus d'origine, et toutes les citations retrouvées mot pour mot. Le titre et la note de chacune indiquent maintenant l'instance, la date, l'orateur, son groupe, le texte examiné et s'il parlait au nom du groupe.
  - Peines planchers : `pos_pp_cion_*` (7), `pos_pp_an_seance_20261126` et `pos_pp_senat_rapport219_peines_planchers`.
  - Mineurs : `pos_jmin_cion_*` (3), `pos_jmin_an_rapport_3482` et `pos_jmin_senat_cr_20250325`.
  - Alternatives à l'incarcération : `pos_altinc_an_cr_cion_lois_20260401`.
  - Nouveaux réacteurs : `pos_enr_an_cr_seance_16052023`.
  - Trois notes ont été corrigées : l'intervention de 2023 était une discussion générale et non une explication de vote ; le RN veut durcir le texte sur les peines alternatives, il ne le « soutient » pas ; l'oratrice GDR sur les mineurs est rattachée à Progrès-974.
  - Aucune position n'a changé.

### 2.7 Documentation et app

- `docs/GUIDE_CODAGE.md` : nouveau §4 qui reprend les 3 décisions du 2026-12-22, avec le script ; le §1.3 mentionne l'orateur de groupe.
- `content/README.md` : état actuel, commande `appliquer-via-parti`, ligne `via_parti` du tableau des conventions, décisions.
- App : page Méthode (§6, « D'où viennent les positions ») et page Limites (« Positions de parti »). Elles précisent qu'il s'agit du **propre** parti du candidat, et la page Méthode décrit la règle du dirigeant et celle des orateurs de groupe.
- `package.json` : nouveau script `appliquer-via-parti`.

## 3. Nouveaux totaux

Le comptage porte sur les promesses : une par entité et par question, soit 16 × 30 = 480 attendues. 20 cases n'ont qu'un vote, sans promesse, comme en phase 3.

| | Avant (phase 3) | Après le lot 1 |
|---|---|---|
| Promesses vérifiées | 213 | **237** (49 %), dont 9 `via_parti` |
| À vérifier | 55 | **66** |
| Non positionnées | 176 | **157** |
| Votes vérifiés | 73 | **74** (+1 : Place publique, voitures 2035) |

### Par entité

Chaque cellule donne les promesses vérifiées / à vérifier / non positionnées. La colonne « Total avant » est l'état de la phase 3.

| Entité | Type | Finances | Énergie | Justice | **Total** | Total avant | Votes |
|---|---|---|---|---|---|---|---|
| Rassemblement national | parti | 3/2/0 | 5/0/0 | 4/1/0 | **12/3/0** | 12/3/0 | 7 |
| Renaissance | parti | 5/0/0 | 4/0/0 | 4/1/0 | **13/1/0** | 13/1/0 | 7 |
| La France insoumise | parti | 5/0/0 | 4/1/0 | 5/0/0 | **14/1/0** | 14/0/1 | 7 |
| Parti socialiste | parti | 2/2/0 | 2/1/1 | 4/1/0 | **8/4/1** | 6/4/3 | 7 |
| Les Républicains | parti | 4/0/1 | 4/0/1 | 3/2/0 | **11/2/2** | 10/2/3 | 7 |
| Les Écologistes | parti | 3/1/0 | 3/2/0 | 3/1/1 | **9/4/1** | 9/3/2 | 7 |
| MoDem | parti | 1/2/1 | 2/0/2 | 2/0/3 | **5/2/6** | 5/2/6 | 7 |
| Horizons | parti | 5/0/0 | 2/1/1 | 5/0/0 | **12/1/1** | 12/1/1 | 7 |
| Parti communiste français | parti | 1/2/1 | 2/1/2 | 1/1/3 | **4/4/6** | 3/4/7 | 4 |
| UDR | parti | 1/1/3 | 1/0/3 | 2/1/2 | **4/2/8** | 3/2/9 | 6 |
| Place publique | parti | 1/3/1 | 3/0/2 | 2/2/2 | **6/5/5** | — | 1 |
| Marine Le Pen | candidat | 3/2/0 | 5/0/0 | 4/2/0 | **12/4/0** | 12/4/0 | 1 |
| Jean-Luc Mélenchon | candidat | 5/0/0 | 4/1/0 | 5/1/0 | **14/2/0** | 14/1/1 | 0 |
| Raphaël Glucksmann | candidat | 1/3/1 | 3/0/1 | 2/2/2 | **6/5/4** | 1/4/10 | 1 |
| Gabriel Attal | candidat | 5/0/0 | 4/0/1 | 5/1/0 | **14/1/1** | 13/1/2 | 1 |
| Édouard Philippe | candidat | 5/0/0 | 2/1/2 | 6/0/0 | **13/1/2** | 12/1/3 | 0 |
| Bruno Retailleau | candidat | 4/0/1 | 4/0/1 | 4/2/0 | **12/2/2** | 12/2/2 | 1 |
| Fabien Roussel | candidat | 2/1/2 | 3/1/1 | 1/0/5 | **6/2/8** | 5/2/9 | 1 |
| Nathalie Arthaud | candidat | 1/3/1 | 1/0/4 | 0/0/6 | **2/3/11** | 1/3/12 | 0 |
| Anasse Kazib | candidat | 1/1/3 | 1/0/4 | 0/0/6 | **2/1/13** | 1/1/14 | 0 |
| Delphine Batho | candidat | 1/0/4 | 0/1/4 | 0/0/6 | **1/1/14** | 1/0/15 | 1 |
| Antoine Mikolajczak | candidat | 2/0/3 | 1/0/4 | 0/0/6 | **3/0/13** | 3/0/13 | 0 |
| Clara Egger | candidat | 0/0/5 | 0/0/5 | 0/0/6 | **0/0/16** | 0/0/16 | 0 |
| Juan Branco | candidat | 3/1/1 | 2/1/2 | 0/3/3 | **5/5/6** | 5/4/7 | 0 |
| Natacha Polony | candidat | 0/2/3 | 0/2/3 | 2/0/4 | **2/4/10** | 2/3/11 | 0 |
| Dominique de Villepin | candidat | 4/0/1 | 3/1/1 | 2/0/4 | **9/1/6** | 8/2/6 | 0 |
| David Lisnard | candidat | 3/0/2 | 1/1/3 | 4/1/1 | **8/2/6** | 8/2/6 | 0 |
| Nicolas Dupont-Aignan | candidat | 3/0/2 | 5/0/0 | 4/0/2 | **12/0/4** | 12/0/4 | 1 |
| Florian Philippot | candidat | 1/1/3 | 5/0/0 | 3/0/3 | **9/1/6** | 8/1/7 | 0 |
| Éric Zemmour | candidat | 2/2/1 | 3/0/2 | 4/0/2 | **9/2/5** | 8/2/6 | 0 |

## 4. Ce qui reste vide, et pourquoi

- **Marché européen, non positionnés** :
  - UDR : aucune promesse trouvée. Le site du parti est hors service, et ses amendements et interventions de juin 2025 ont été lus.
  - Arthaud, Kazib, Mikolajczak, Egger : leurs programmes ont été lus en entier, rien sur le sujet. Egger renvoie les choix énergétiques au référendum.
  - Lisnard : rien dans son programme ni sur son site.
- **Marché européen, à vérifier** :
  - Écologistes : piste en commission qui porte sur les exportations ; la motion EELV de 2024 est introuvable.
  - Batho : déclaration de 2023, sans proposition explicite.
  - Polony : elle critique la concurrence européenne sans parler du prix.
- **Taxe carbone, non positionnés** :
  - LR, Retailleau, Horizons, Philippe, MoDem : sitemaps parcourus en entier, rien sur la taxe carbone nationale.
  - Place publique et Glucksmann : seulement la fiscalité du kérosène et des billets d'avion.
  - Batho : rien sur ses pages de priorités.
  - Egger : aucune mesure fiscale.
- **Taxe carbone, à vérifier** :
  - LFI et Mélenchon : blocage du prix, sans rien sur la fiscalité.
  - Écologistes : rejet de l'ETS2 pour les ménages, sans rien sur la composante carbone.
  - Branco, Polony : pistes ambiguës.
  - Lisnard : page non datée.
- **Place publique** : 5 cases non positionnées (taxe carbone, impôts de production, mineurs, vidéosurveillance, promesse sur 2035) et 5 à vérifier (déficit, dépense, hauts patrimoines, peines planchers, places de prison). Seul un livret 2027 de Glucksmann est publié (« Révolution écologique ») ; les livrets finances, justice, industrie et transports sont annoncés.
- **Candidats dont le parti n'est pas au registre : aucune reprise `via_parti`.** Ces candidats n'ont pas de `parti_id`, donc le script ne leur attribue jamais la position d'un parti :
  - Zemmour (Reconquête), Dupont-Aignan (Debout la France), Philippot (Les Patriotes) ;
  - Arthaud (Lutte ouvrière), Kazib (Révolution permanente), Batho (Génération écologie) ;
  - Mikolajczak (Équinoxe), Egger (Solution démocratique), Branco (Les Ruches) ;
  - Villepin (La France humaniste), Lisnard (Nouvelle Énergie) ;
  - Polony (sans étiquette).

  **Question à poser à l'utilisateur** : faut-il ajouter ces partis au registre comme entités, ou au moins comme `parti_id`, pour que leurs textes puissent servir de position via le parti ? Cela demanderait d'assouplir la règle actuelle « un parti par groupe de l'Assemblée ». Aujourd'hui, les textes de ces mouvements ne sont utilisés que s'ils engagent explicitement le candidat. Par exemple, l'appel des Patriotes est retenu comme position de Philippot, parce que le projet de ce mouvement lui sert déjà de programme.

## 5. Documents à télécharger (pages bloquées ou absentes)

- **Glucksmann et Place publique** :
  - glucks2027.fr : WebFetch renvoie une erreur HTTP 500. Les livrets à venir (finances, justice, industrie, transports) sont à relire dès leur parution.
  - Transcription ou vidéo du meeting de Paris du 6/12/2026.
  - Programme des européennes 2024 « Réveiller l'Europe » : PDF nationbuilder en accès refusé.
  - Article d'Il Foglio du 25/11/2026 (abandon de la taxe Zucman ?), et surtout la déclaration d'origine.
  - Relevé nominal officiel PV-10-2026-12-15-RCV du Parlement européen (page anti-robot).
- **Marché européen** :
  - Motion du Conseil fédéral d'EELV de février 2024 (cf.eelv.fr, 404, absente d'archive.org).
  - Vidéo Zemmour « Nous devons sortir du marché européen de l'énergie » (actu.orange.fr, 404).
  - civiqo.fr (HTTP 429).
  - Site de l'UDR (hors service).
  - Message X de Retailleau d'avril 2026 (« fausse piste »).
  - Livre de Polony « La France, corps et âme ».
  - Vidéo de l'audition de Luc Rémont du 13/12/2023.
- **Taxe carbone** :
  - Ciotti sur X (402), CNews (403) et Europe 1 (403) : déclaration du président de l'UDR.
  - Yahoo (404) ; Boursorama (410), pour la dépêche AFP sur Roussel.
  - Une nouvelle tentative avec curl a été bloquée par le contrôle automatique. Ce blocage n'a pas été contourné.
- **Autres pistes** :
  - Lisnard : message X du 26/10/2026 et livrets Nouvelle Énergie.
  - Batho : comptes rendus de l'Assemblée et communiqués de Génération écologie.
  - Kazib : programme 2027 définitif.
  - Polony : livre « Économie ».

## 6. Points douteux, à trancher en phase 4

1. **Glucksmann codé à partir de l'Acte un comme déclaration propre** (`via_parti: false`). Cela concerne les réacteurs, l'éolien, le marché européen, les effectifs, les peines alternatives, et le cannabis déjà en phase 3.
   - Il est co-président de Place publique et co-directeur de la publication, d'où ce choix.
   - L'Acte un est pourtant un projet de parti de 2025, antérieur à son programme 2027, qui est seulement muet sur ces sujets.
   - Alternative : retirer ces positions propres, puis relancer `npm run appliquer-via-parti`. Les copies seraient alors étiquetées « position du parti », avec les mêmes valeurs.
2. **Éolien terrestre +1 (Place publique et Glucksmann)** : l'Acte un parle de « toutes les énergies renouvelables » et cite le « vent » parmi les ressources régionales, mais il ne dit pas « éolien terrestre ». J'ai gardé +1, parce que les « énergies marines » sont citées à part, si bien que « vent » désigne l'éolien à terre. Repli possible : à vérifier.
3. **PS marché européen +2** : j'ai relu la page. La proposition est explicite et placée en tête (« Sortir l'électricité de la logique de marché… Réserver la logique de marché aux échanges transfrontaliers »), mais elle ne nomme pas le « marché européen ». +1 reste défendable.
4. **LR et Retailleau marché européen +1** : la mesure n° 87 repose sur un contrat pour différence, et Retailleau a jugé la sortie du marché européen « une fausse piste » (Public Sénat, 23/04/2026, message d'origine non lu). Les deux cases sont à recoder ensemble (0 ou -1 possibles).
5. **Zemmour +2** : la source est un message de 2022. Le programme de 2024 ne vise que l'ARENH. Si la déclaration est jugée trop ancienne, passer en à vérifier.
6. **Attal -1** : la déclaration date de 2024, quand il était Premier ministre ; son programme 2027 est muet.
7. **Règle « une baisse des taxes sur l'énergie vaut -1 sur la taxe carbone »** : elle n'est toujours pas validée. Elle s'applique aux nouveaux codages du PCF, de l'UDR, de Roussel, de Philippot et d'Arthaud, et aux codages existants du RN, de Le Pen, de Dupont-Aignan et de Zemmour. Si la règle est refusée, toutes ces cases repassent à vérifier.
8. **UDR taxe carbone** : la source est une question au Gouvernement **en séance**, et non une intervention en commission. Le député y énonce explicitement la position du parti (« L'UDR et le RN défendent… »). J'ai relu le compte rendu aujourd'hui. Le contexte est cité, mais le cas sort du strict périmètre de la décision sur les orateurs en commission.
9. **Kazib -1** : la source est un programme de 2022, daté seulement par les métadonnées du PDF.
10. **Villepin +1** : son dispositif est un corridor de prix sur l'accise, pas une trajectoire de hausse. On pourrait coder 0.
11. **Orateurs de groupe** :
    - MoDem, peines planchers (+1) : approbation du principe, mais « Notre groupe n'est globalement pas favorable ». 0 est possible.
    - PCF, mineurs : l'oratrice GDR (K/Bidi) est rattachée à Progrès-974 et non au PCF, et l'appartenance de Brossat n'est pas vérifiée. La case reste à vérifier.
    - Hetzel (rapporteur) et Daubresse (Sénat) ne sont pas formellement orateurs désignés.
    - Les sources relues gardent `date_consultation` = 2026-12-17 ; la relecture du 22/12 est notée dans chaque note.
12. **Place publique, `groupe_an` = « Socialistes et apparentés »**, le même que celui du PS : ses députés ne sont qu'apparentés. Les orateurs du groupe engagent le PS, pas Place publique.
13. **Philippe via_parti (marché européen)** : la position d'Horizons repose sur le programme Ensemble 2024, une coalition, et non sur un texte propre à Horizons.
