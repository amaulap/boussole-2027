# Vérification indépendante (phase 4, cahier des charges §8.4)

Date : 2026-12-22. Périmètre : 3 thèmes (finances, énergie, justice), 16 questions, 33 indicateurs, 30 candidats et partis,
291 sources.

## 1. Méthode

- **Vérification par source.** Le contenu a été découpé en 12 lots (`docs/phase4/lots/lot_01.json` … `lot_12.json`).
  Chaque lot regroupe des sources et, pour chacune, les éléments qui la citent : positions, chiffres d'indicateurs,
  arguments, notes de consensus, statuts de candidature. Le vérificateur rouvre la source (page web, PDF téléchargé et
  converti par `pdftotext` quand WebFetch ne savait pas le lire) et rend pour chaque élément un verdict :
  `conforme`, `incorrect`, `non_trouve` (absent de cette source), `douteux` (présent mais interprétation ou date
  discutable) ou `inaccessible`, avec l'extrait qui le prouve.
- **Indépendance.** Les vérificateurs n'ont rédigé aucun élément du contenu. Un relecteur distinct, lui aussi
  extérieur à la rédaction, a fait la relecture de neutralité (intitulés, contextes, équilibre et ordre des arguments,
  anonymisation, cohérence du codage). Les corrections ont ensuite été appliquées par un agent intégrateur.
  Chaque correction cite le verdict qui la motive. Quand un verdict paraissait contestable, l'agent a rouvert la
  source une seule fois (copies locales des PDF) avant de trancher.
- **Relecteurs.** Vérificateurs, relecteur de neutralité et intégrateur sont des relecteurs automatisés (modèles de
  langage), distincts de ceux qui ont rédigé le contenu : ils n'ont pas de mémoire commune avec les rédacteurs des
  phases 3 et lot 1.
- **Lecture d'un verdict « par source ».** Un élément peut être `non_trouve` dans une source et `conforme` dans une
  autre : beaucoup de verdicts négatifs portent sur une source complémentaire (presse qui date un programme, texte
  d'amendement joint à un scrutin, page d'index). Ils sont résolus en retirant la source inutile, ou en constatant
  que l'élément est établi par une autre source déjà citée.

## 2. Bilan chiffré

768 éléments contrôlés, tous lots vérifiés (aucun lot sans rapport).

| Verdict | Nombre | Part |
|---|---:|---:|
| conforme | 411 | 53,5 % |
| douteux | 167 | 21,7 % |
| non_trouve | 155 | 20,2 % |
| incorrect | 24 | 3,1 % |
| inaccessible | 11 | 1,4 % |

Traitement des 357 verdicts non conformes :

| Traitement | Nombre approx. | Exemples |
|---|---:|---|
| Source complémentaire d'un vote (amendement, rapport, compte rendu, texte adopté) : le scrutin, déjà cité, prouve le vote. Aucun changement | ~75 | lots 05 (I-2566), 06 (rapport 1187, TA 91, CR commission), 07 (CR du 15/01/2026, amendement n° 40) |
| Élément composite (plusieurs chiffres, plusieurs organismes) : chaque partie est établie par une autre source de la même liste. Aucun changement | ~110 | arguments RTE / CRE / Eurostat, consensus CAE / Académie de médecine, séries Insee / Eurostat |
| Source d'index, de registre ou de presse retirée d'une position (elle ne contenait pas la position) | 90 retraits | `reg_renaissance_le_parti`, `reg_prog_melenchon_2027`, `pos_fdp_horizons_organisation`, `reg_prog_attal_2027`… |
| Correction de fond (valeur, date, citation, proposition, statut, texte d'argument) | ~120 modifications | voir §3 |
| Verdict contesté ou valeur maintenue avec justification | 9 | voir §3, lignes « (aucun changement) » |
| Inaccessible : donnée conservée, listée en §4 | 11 | communiqué du Parlement européen (HTTP 403) |

Journal complet : 230 lignes, reproduites en §3.

## 3. Corrections appliquées

« (aucun changement) » signale une décision motivée de ne pas suivre le verdict, ou une valeur maintenue après
examen. Les copies `via_parti` des candidats ont ensuite été recalculées par `npm run appliquer-via-parti`.

Corrections notables :

- **Pages d'index utilisées comme preuves** : la page institutionnelle de Renaissance, les pages d'accueil des
  programmes Mélenchon, Attal, Villepin, Philippot, Le Pen, Retailleau et MoDem, l'organigramme d'Horizons et
  l'article LCP sur la désignation de Retailleau ne contenaient aucune des positions qui les citaient. Ces sources
  ont été retirées des positions. Villepin est maintenant rattaché aux chapitres 1 et 3 de son programme.
- **Attal / Renaissance** : dépense publique datée du 23/11/2026, « sans hausse d'impôts » retiré de la
  proposition, valeur passée à +2 (150 Md€ d'économies explicites, comme Philippe). La proposition sur les impôts de
  production se limite désormais à la CVAE. Les positions sur la taxe carbone et l'impôt sur les grands patrimoines
  (-1) sont datées du 3/07/2026, et leur proposition anonymisée dit qu'elles découlent d'un engagement général.
- **Roussel, taxe carbone** : la page programme ne parle que de la TVA sur le gaz et l'électricité. La position est
  recodée sur le tract du 17/09/2026 (-1, déclaration).
- **RN, marché européen** : citation rattachée au communiqué du 19/10/2023 (date corrigée). L'amendement GDR 371,
  sans signataire RN, est retiré.
- **Votes de groupes pluripartites ou peu représentatifs → `a_verifier`** : PCF (GDR) sur 3 scrutins, UDR (2 votants
  sur 16) sur l'éolien et sur 2035.
- **Règle §4 « programme du dirigeant = programme du parti » appliquée** : Horizons (peines planchers +2, peines
  alternatives, nouveaux réacteurs, dépense publique), Renaissance (peines alternatives), LR (nouveaux réacteurs +2,
  éolien, dépense publique).
- **Règle §7 appliquée à tous** : Philippe et Lisnard -2 → -1 sur les peines alternatives, Zemmour -2 → -1 sur
  l'impôt minimum ; Lisnard +2 → +1 sur les peines planchers (récidivistes seulement).
- **Cohérence (neutralité)** : LFI et Mélenchon +1 → +2 sur 2035 (mesure plus forte), LR et Retailleau -2 → -1
  (« remettre à plat »), Philippot +1 → +2 sur les nouveaux réacteurs, Kazib -1 → -2 sur la taxe carbone (opposition
  explicite), Écologistes -1 → -2 sur la dépense publique. Villepin taxe carbone → `a_verifier` (couloir de prix,
  pas de hausse). MoDem peines planchers → `a_verifier` (groupe « globalement pas favorable »).
- **Arguments** : phrase cassée réparée et argument « trafics / mineurs » du CAE ajouté côté « pour » (cannabis) ;
  « inhabituel » remplacé (la Cour juge l'effort « pas inédit ») ; extrapolation retirée de l'argument du HCC (2035) ;
  volet IPP introuvable retiré de l'argument mineurs ; écart des impôts de production reformulé (il n'a pas baissé
  face à la moyenne UE) ; inférences détachées des organismes (HCC, rapport AN).
- **Contextes** : phrase « contre » retirée du contexte prisons, « vidéoprotection » remplacé par
  « vidéosurveillance », quatre contextes raccourcis.
- **GUIDE_CODAGE** : §2 précise le traitement des votes (rejet d'amendement = ±1, groupes pluripartites, scrutins
  à 1 ou 2 votants, sources complémentaires d'un vote) ; §7 précise l'application de la règle « sens contraire ».

### Tableau de toutes les corrections

| # | Élément | Champ | Avant → après | Motif (verdict) |
|---|---|---|---|---|
| 1 | justice_peines_planchers / parti_renaissance (declaration) | source_ids | - reg_renaissance_le_parti → retirée | page institutionnelle sans aucune position (lot 04) |
| 2 | energie_eolien_terrestre / parti_renaissance (programme) | source_ids | - reg_renaissance_le_parti → retirée | page institutionnelle sans aucune position (lot 04) |
| 3 | energie_marche_europeen / parti_renaissance (declaration) | source_ids | - reg_renaissance_le_parti → retirée | page institutionnelle sans aucune position (lot 04) |
| 4 | finances_impots_production / parti_renaissance (programme) | source_ids | - reg_renaissance_le_parti → retirée | page institutionnelle sans aucune position (lot 04) |
| 5 | finances_deficit_3pct / parti_renaissance (programme) | source_ids | - reg_renaissance_le_parti → retirée | page institutionnelle sans aucune position (lot 04) |
| 6 | justice_places_prison / parti_renaissance (programme) | source_ids | - reg_renaissance_le_parti → retirée | page institutionnelle sans aucune position (lot 04) |
| 7 | justice_mineurs / parti_renaissance (programme) | source_ids | - reg_renaissance_le_parti → retirée | page institutionnelle sans aucune position (lot 04) |
| 8 | finances_depense_publique / parti_renaissance (programme) | source_ids | - reg_renaissance_le_parti → retirée | page institutionnelle sans aucune position (lot 04) |
| 9 | energie_taxe_carbone / parti_renaissance (programme) | source_ids | - reg_renaissance_le_parti → retirée | page institutionnelle sans aucune position (lot 04) |
| 10 | finances_effectifs_fp / parti_renaissance (programme) | source_ids | - reg_renaissance_le_parti → retirée | page institutionnelle sans aucune position (lot 04) |
| 11 | justice_videosurveillance_algo / parti_renaissance (programme) | source_ids | - reg_renaissance_le_parti → retirée | page institutionnelle sans aucune position (lot 04) |
| 12 | finances_impot_hauts_patrimoines / parti_renaissance (programme) | source_ids | - reg_renaissance_le_parti → retirée | page institutionnelle sans aucune position (lot 04) |
| 13 | energie_eolien_terrestre / parti_lfi (declaration) | source_ids | - reg_prog_melenchon_2027 → retirée | page d'accueil du livre, sans chapitres ni positions (lot 04) |
| 14 | energie_eolien_terrestre / candidat_jean_luc_melenchon (declaration) | source_ids | - reg_prog_melenchon_2027 → retirée | page d'accueil du livre, sans chapitres ni positions (lot 04) |
| 15 | energie_marche_europeen / parti_lfi (programme) | source_ids | - reg_prog_melenchon_2027 → retirée | page d'accueil du livre, sans chapitres ni positions (lot 04) |
| 16 | energie_marche_europeen / candidat_jean_luc_melenchon (programme) | source_ids | - reg_prog_melenchon_2027 → retirée | page d'accueil du livre, sans chapitres ni positions (lot 04) |
| 17 | justice_cannabis / candidat_jean_luc_melenchon (programme) | source_ids | - reg_prog_melenchon_2027 → retirée | page d'accueil du livre, sans chapitres ni positions (lot 04) |
| 18 | energie_thermique_2035 / parti_lfi (programme) | source_ids | - reg_prog_melenchon_2027 → retirée | page d'accueil du livre, sans chapitres ni positions (lot 04) |
| 19 | energie_thermique_2035 / candidat_jean_luc_melenchon (programme) | source_ids | - reg_prog_melenchon_2027 → retirée | page d'accueil du livre, sans chapitres ni positions (lot 04) |
| 20 | finances_impots_production / candidat_jean_luc_melenchon (programme) | source_ids | - reg_prog_melenchon_2027 → retirée | page d'accueil du livre, sans chapitres ni positions (lot 04) |
| 21 | energie_nouveaux_reacteurs / parti_lfi (programme) | source_ids | - reg_prog_melenchon_2027 → retirée | page d'accueil du livre, sans chapitres ni positions (lot 04) |
| 22 | energie_nouveaux_reacteurs / candidat_jean_luc_melenchon (programme) | source_ids | - reg_prog_melenchon_2027 → retirée | page d'accueil du livre, sans chapitres ni positions (lot 04) |
| 23 | finances_effectifs_fp / parti_lfi (programme) | source_ids | - reg_prog_melenchon_2027 → retirée | page d'accueil du livre, sans chapitres ni positions (lot 04) |
| 24 | finances_effectifs_fp / candidat_jean_luc_melenchon (programme) | source_ids | - reg_prog_melenchon_2027 → retirée | page d'accueil du livre, sans chapitres ni positions (lot 04) |
| 25 | energie_marche_europeen / candidat_gabriel_attal (declaration) | source_ids | - reg_prog_attal_2027 → retirée | page d'ensemble : citations absentes, elles sont sur les pages de mesure (lot 01) |
| 26 | finances_depense_publique / parti_renaissance (programme) | source_ids | - reg_prog_attal_2027 → retirée | page d'ensemble : citations absentes, elles sont sur les pages de mesure (lot 01) |
| 27 | finances_depense_publique / candidat_gabriel_attal (programme) | source_ids | - reg_prog_attal_2027 → retirée | page d'ensemble : citations absentes, elles sont sur les pages de mesure (lot 01) |
| 28 | energie_nouveaux_reacteurs / candidat_gabriel_attal (programme) | source_ids | - reg_prog_attal_2027 → retirée | page d'ensemble : citations absentes, elles sont sur les pages de mesure (lot 01) |
| 29 | finances_impot_hauts_patrimoines / parti_renaissance (programme) | source_ids | - reg_prog_attal_2027 → retirée | page d'ensemble : citations absentes, elles sont sur les pages de mesure (lot 01) |
| 30 | finances_impot_hauts_patrimoines / candidat_gabriel_attal (programme) | source_ids | - reg_prog_attal_2027 → retirée | page d'ensemble : citations absentes, elles sont sur les pages de mesure (lot 01) |
| 31 | energie_marche_europeen / candidat_dominique_de_villepin (programme) | source_ids | - reg_prog_villepin_2027 → retirée | page d'index : citer les chapitres (lot 03) |
| 32 | justice_places_prison / candidat_dominique_de_villepin (programme) | source_ids | - reg_prog_villepin_2027 → retirée | page d'index : citer les chapitres (lot 03) |
| 33 | finances_impot_hauts_patrimoines / candidat_dominique_de_villepin (programme) | source_ids | - reg_prog_villepin_2027 → retirée | page d'index : citer les chapitres (lot 03) |
| 34 | energie_eolien_terrestre / candidat_florian_philippot (programme) | source_ids | - reg_prog_philippot_2027 → retirée | page d'index : le contenu est dans le PDF (lot 03) |
| 35 | energie_marche_europeen / candidat_florian_philippot (programme) | source_ids | - reg_prog_philippot_2027 → retirée | page d'index : le contenu est dans le PDF (lot 03) |
| 36 | energie_thermique_2035 / candidat_florian_philippot (programme) | source_ids | - reg_prog_philippot_2027 → retirée | page d'index : le contenu est dans le PDF (lot 03) |
| 37 | finances_depense_publique / candidat_florian_philippot (programme) | source_ids | - reg_prog_philippot_2027 → retirée | page d'index : le contenu est dans le PDF (lot 03) |
| 38 | energie_taxe_carbone / candidat_florian_philippot (declaration) | source_ids | - reg_prog_philippot_2027 → retirée | page d'index : le contenu est dans le PDF (lot 03) |
| 39 | energie_nouveaux_reacteurs / candidat_florian_philippot (programme) | source_ids | - reg_prog_philippot_2027 → retirée | page d'index : le contenu est dans le PDF (lot 03) |
| 40 | justice_cannabis / parti_horizons (programme) | source_ids | - pos_fdp_horizons_organisation → retirée | organigramme sans contenu programmatique (lot 03) |
| 41 | finances_impots_production / parti_horizons (programme) | source_ids | - pos_fdp_horizons_organisation → retirée | organigramme sans contenu programmatique (lot 03) |
| 42 | finances_deficit_3pct / parti_horizons (programme) | source_ids | - pos_fdp_horizons_organisation → retirée | organigramme sans contenu programmatique (lot 03) |
| 43 | justice_places_prison / parti_horizons (programme) | source_ids | - pos_fdp_horizons_organisation → retirée | organigramme sans contenu programmatique (lot 03) |
| 44 | justice_mineurs / parti_horizons (programme) | source_ids | - pos_fdp_horizons_organisation → retirée | organigramme sans contenu programmatique (lot 03) |
| 45 | finances_depense_publique / parti_horizons (declaration) | source_ids | - pos_fdp_horizons_organisation → retirée | organigramme sans contenu programmatique (lot 03) |
| 46 | finances_effectifs_fp / parti_horizons (programme) | source_ids | - pos_fdp_horizons_organisation → retirée | organigramme sans contenu programmatique (lot 03) |
| 47 | justice_videosurveillance_algo / parti_horizons (programme) | source_ids | - pos_fdp_horizons_organisation → retirée | organigramme sans contenu programmatique (lot 03) |
| 48 | finances_impot_hauts_patrimoines / parti_horizons (programme) | source_ids | - pos_fdp_horizons_organisation → retirée | organigramme sans contenu programmatique (lot 03) |
| 49 | finances_impots_production / parti_lr (programme) | source_ids | - pos_def3_presse_lcp_designation_lr → retirée | article sur la désignation, sans contenu programmatique (lot 03) |
| 50 | finances_deficit_3pct / parti_lr (programme) | source_ids | - pos_def3_presse_lcp_designation_lr → retirée | article sur la désignation, sans contenu programmatique (lot 03) |
| 51 | justice_mineurs / parti_lr (programme) | source_ids | - pos_def3_presse_lcp_designation_lr → retirée | article sur la désignation, sans contenu programmatique (lot 03) |
| 52 | finances_effectifs_fp / parti_lr (programme) | source_ids | - pos_def3_presse_lcp_designation_lr → retirée | article sur la désignation, sans contenu programmatique (lot 03) |
| 53 | justice_videosurveillance_algo / parti_lr (programme) | source_ids | - pos_def3_presse_lcp_designation_lr → retirée | article sur la désignation, sans contenu programmatique (lot 03) |
| 54 | energie_marche_europeen / candidat_marine_le_pen (declaration) | source_ids | - reg_prog_lepen_2027 → retirée | page-liste /actualites sans la phrase (lot 04) |
| 55 | energie_marche_europeen / candidat_bruno_retailleau (programme) | source_ids | - reg_prog_retailleau_2027 → retirée | page d'index sans contenu de mesure (lot 08) |
| 56 | justice_peines_planchers / parti_modem (declaration) | source_ids | - reg_modem_accueil → retirée | page d'accueil mouvante, sans les positions (lot 11) |
| 57 | energie_marche_europeen / parti_modem (declaration) | source_ids | - reg_modem_accueil → retirée | page d'accueil mouvante, sans les positions (lot 11) |
| 58 | justice_mineurs / parti_modem (declaration) | source_ids | - reg_modem_accueil → retirée | page d'accueil mouvante, sans les positions (lot 11) |
| 59 | energie_marche_europeen / candidat_eric_zemmour (declaration) | source_ids | - reg_prog_zemmour_2027 → retirée | page /priorites sans mention du marché européen (lot 10) |
| 60 | finances_impot_hauts_patrimoines / candidat_antoine_mikolajczak (programme) | source_ids | - reg_prog_mikolajczak_2027 → retirée | 12 mesures phares sans l'ISF (lot 04) |
| 61 | energie_eolien_terrestre / candidat_raphael_glucksmann (declaration) | source_ids | - pos_enr_glucksmann_souverainete → retirée | citation et date absentes de cette page (lot 03) |
| 62 | energie_nouveaux_reacteurs / candidat_raphael_glucksmann (declaration) | source_ids | - pos_enr_glucksmann_souverainete → retirée | citation et date absentes de cette page (lot 03) |
| 63 | finances_effectifs_fp / parti_rn (declaration) | source_ids | - pos_effp_presse_publicsenat_contre_budget_rn → retirée | article sans la citation ni les départs non remplacés (lot 11) |
| 64 | finances_effectifs_fp / candidat_marine_le_pen (declaration) | source_ids | - pos_effp_presse_publicsenat_contre_budget_rn → retirée | article sans la citation ni les départs non remplacés (lot 11) |
| 65 | justice_places_prison / parti_rn (declaration) | source_ids | - pos_prison_presse_fi_bardella_martinique → retirée | article sans la citation, la date ni la mesure (lot 10) |
| 66 | energie_marche_europeen / parti_lr (programme) | source_ids | - l1marchea_presse_publicsenat_retailleau_bardella → retirée | article d'avril 2026 sans le programme, et contradictoire (lot 11) |
| 67 | energie_taxe_carbone / parti_ps (programme) | source_ids | - pos_canna_ps_projet_securites → retirée | page sécurité sans rapport avec la fiscalité carbone (lot 05) |
| 68 | finances_impots_production / parti_lr (programme) | source_ids | - pos_fdp_lr_retailleau_interview_aout_2026 → retirée | entretien d'août 2026 sans ces mesures (lot 05) |
| 69 | finances_deficit_3pct / parti_lr (programme) | source_ids | - pos_fdp_lr_retailleau_interview_aout_2026 → retirée | entretien d'août 2026 sans ces mesures (lot 05) |
| 70 | finances_depense_publique / candidat_bruno_retailleau (programme) | source_ids | - pos_fdp_lr_retailleau_interview_aout_2026 → retirée | entretien d'août 2026 sans ces mesures (lot 05) |
| 71 | finances_effectifs_fp / parti_lr (programme) | source_ids | - pos_fdp_lr_retailleau_interview_aout_2026 → retirée | entretien d'août 2026 sans ces mesures (lot 05) |
| 72 | finances_effectifs_fp / parti_lr (programme) | source_ids | - pos_effp_lr_retailleau_2025 → retirée | entretien 2025 sans les 400 000 départs (lot 05) |
| 73 | energie_marche_europeen / parti_rn (declaration) | source_ids | - pos_eme_an_amdt371_gdr → retirée | amendement GDR sans signataire RN (lot 06) |
| 74 | justice_peines_planchers / parti_lr (declaration) | source_ids | - pos_pp_senat_rapport219_peines_planchers → retirée | texte sénatorial différent, soutien conditionnel (lot 11) |
| 75 | finances_depense_publique / candidat_edouard_philippe (programme) | source_ids | - pos_fdp_horizons_discours_5_juillet_2026 → retirée | discours sans les 150 Md€ (lot 03) |
| 76 | justice_places_prison / candidat_dominique_de_villepin (programme) | source_ids | — → + pos_altinc_villepin_chapitre3 | proposition 28 au chapitre 3 (lot 03) |
| 77 | finances_impot_hauts_patrimoines / candidat_dominique_de_villepin (programme) | source_ids | — → + pos_enr_villepin_chapitre1 | proposition 010 au chapitre 1 (lot 03) |
| 78 | finances_depense_publique / parti_renaissance (programme) | valeur | 1 → 2 | page deficit-sous-trois-pour-cent mise à jour le 23/11/2026, « sans hausse d'impôts » absent (lot 01) ; +2 aligné sur Philippe (150 Md€ explicites, neutralité A1) |
| 79 | finances_depense_publique / parti_renaissance (programme) | date | 2026-12-12 → 2026-11-23 | page deficit-sous-trois-pour-cent mise à jour le 23/11/2026, « sans hausse d'impôts » absent (lot 01) ; +2 aligné sur Philippe (150 Md€ explicites, neutralité A1) |
| 80 | finances_depense_publique / parti_renaissance (programme) | proposition_anonymisee | Réaliser 150 milliards d’euros d’économies, aux deux tiers sur les dépenses sociales, san… → Réaliser 150 milliards d’euros d’économies, aux deux tiers sur les dépenses sociales, pour un déficit sous 3 % avant 20… | page deficit-sous-trois-pour-cent mise à jour le 23/11/2026, « sans hausse d'impôts » absent (lot 01) ; +2 aligné sur Philippe (150 Md€ explicites, neutralité A1) |
| 81 | finances_impots_production / parti_renaissance (programme) | proposition_anonymisee | Mener à son terme la suppression de la CVAE et poursuivre la baisse des impôts de product… → Mener à son terme la suppression de la CVAE. | seule la CVAE est sur la page (lot 01) |
| 82 | energie_taxe_carbone / parti_renaissance (programme) | date | 2026-11-23 → 2026-07-03 | date de la fiche (3/07/2026) ; position déduite d'un engagement général, signalée (lot 01) |
| 83 | energie_taxe_carbone / parti_renaissance (programme) | proposition_anonymisee | Ne relever aucun impôt pendant le quinquennat : le redressement des comptes passe par les… → N’augmenter aucun impôt pendant le quinquennat, ce qui exclut de relever la composante carbone. | date de la fiche (3/07/2026) ; position déduite d'un engagement général, signalée (lot 01) |
| 84 | finances_impot_hauts_patrimoines / parti_renaissance (programme) | date | 2026-12-12 → 2026-07-03 | dates incohérentes entre les deux questions ; position déduite d'un engagement général (lot 01) |
| 85 | finances_impot_hauts_patrimoines / parti_renaissance (programme) | proposition_anonymisee | S'engager à n'augmenter aucun impôt pendant le quinquennat et à financer le redressement … → N’augmenter aucun impôt pendant le quinquennat, ce qui exclut un nouvel impôt sur les grands patrimoines. | dates incohérentes entre les deux questions ; position déduite d'un engagement général (lot 01) |
| 86 | justice_mineurs / parti_renaissance (programme) | — | maintenu | verdict « +1 » contesté : mettre fin à l'automaticité de l'atténuation est la mesure de l'intitulé (« réduire »), proposée explicitement → +2 maintenu |
| 87 | finances_depense_publique / candidat_gabriel_attal (programme) | valeur | 1 → 2 | page deficit-sous-trois-pour-cent mise à jour le 23/11/2026, « sans hausse d'impôts » absent (lot 01) ; +2 aligné sur Philippe (150 Md€ explicites, neutralité A1) |
| 88 | finances_depense_publique / candidat_gabriel_attal (programme) | date | 2026-12-12 → 2026-11-23 | page deficit-sous-trois-pour-cent mise à jour le 23/11/2026, « sans hausse d'impôts » absent (lot 01) ; +2 aligné sur Philippe (150 Md€ explicites, neutralité A1) |
| 89 | finances_depense_publique / candidat_gabriel_attal (programme) | proposition_anonymisee | Réaliser 150 milliards d’euros d’économies, aux deux tiers sur les dépenses sociales, san… → Réaliser 150 milliards d’euros d’économies, aux deux tiers sur les dépenses sociales, pour un déficit sous 3 % avant 20… | page deficit-sous-trois-pour-cent mise à jour le 23/11/2026, « sans hausse d'impôts » absent (lot 01) ; +2 aligné sur Philippe (150 Md€ explicites, neutralité A1) |
| 90 | finances_impots_production / candidat_gabriel_attal (programme) | proposition_anonymisee | Mener à son terme la suppression de la CVAE et poursuivre la baisse des impôts de product… → Mener à son terme la suppression de la CVAE. | seule la CVAE est sur la page (lot 01) |
| 91 | energie_taxe_carbone / candidat_gabriel_attal (programme) | date | 2026-11-23 → 2026-07-03 | date de la fiche (3/07/2026) ; position déduite d'un engagement général, signalée (lot 01) |
| 92 | energie_taxe_carbone / candidat_gabriel_attal (programme) | proposition_anonymisee | Ne relever aucun impôt pendant le quinquennat : le redressement des comptes passe par les… → N’augmenter aucun impôt pendant le quinquennat, ce qui exclut de relever la composante carbone. | date de la fiche (3/07/2026) ; position déduite d'un engagement général, signalée (lot 01) |
| 93 | finances_impot_hauts_patrimoines / candidat_gabriel_attal (programme) | date | 2026-12-12 → 2026-07-03 | dates incohérentes entre les deux questions ; position déduite d'un engagement général (lot 01) |
| 94 | finances_impot_hauts_patrimoines / candidat_gabriel_attal (programme) | proposition_anonymisee | S'engager à n'augmenter aucun impôt pendant le quinquennat et à financer le redressement … → N’augmenter aucun impôt pendant le quinquennat, ce qui exclut un nouvel impôt sur les grands patrimoines. | dates incohérentes entre les deux questions ; position déduite d'un engagement général (lot 01) |
| 95 | justice_mineurs / candidat_gabriel_attal (programme) | — | maintenu | verdict « +1 » contesté : mettre fin à l'automaticité de l'atténuation est la mesure de l'intitulé (« réduire »), proposée explicitement → +2 maintenu |
| 96 | energie_taxe_carbone / parti_pcf (declaration) | citation_courte | La baisse des taxes prélevées par l’Etat sur les carburants. → baisser les taxes prélevées par l’État | citation du tract absente de la page du 30/09/2026 : citation reprise de cette page (lot 11) ; prix plafond arrondi (anonymisation) |
| 97 | energie_taxe_carbone / parti_pcf (declaration) | proposition_anonymisee | Bloquer le prix des carburants à 1,60 € le litre et baisser les taxes prélevées par l'Éta… → Plafonner le prix des carburants et baisser les taxes prélevées par l’État sur les carburants. | citation du tract absente de la page du 30/09/2026 : citation reprise de cette page (lot 11) ; prix plafond arrondi (anonymisation) |
| 98 | energie_taxe_carbone / candidat_fabien_roussel (programme) | origine | programme → declaration | la page programme ne parle que de TVA sur gaz et électricité (lot 10) ; recodé sur le tract signé avec F. Roussel, 17/09/2026 (lot 01) |
| 99 | energie_taxe_carbone / candidat_fabien_roussel (declaration) | date | 2026-11-20 → 2026-09-17 | la page programme ne parle que de TVA sur gaz et électricité (lot 10) ; recodé sur le tract signé avec F. Roussel, 17/09/2026 (lot 01) |
| 100 | energie_taxe_carbone / candidat_fabien_roussel (declaration) | citation_courte | et de baisser la TVA sur l'énergie → La baisse des taxes prélevées par l’Etat sur les carburants. | la page programme ne parle que de TVA sur gaz et électricité (lot 10) ; recodé sur le tract signé avec F. Roussel, 17/09/2026 (lot 01) |
| 101 | energie_taxe_carbone / candidat_fabien_roussel (declaration) | proposition_anonymisee | Baisser la TVA sur l'énergie et les taxes prélevées sur les carburants. → Plafonner le prix des carburants et baisser les taxes prélevées par l’État sur les carburants. | la page programme ne parle que de TVA sur gaz et électricité (lot 10) ; recodé sur le tract signé avec F. Roussel, 17/09/2026 (lot 01) |
| 102 | energie_taxe_carbone / candidat_fabien_roussel (declaration) | source_ids | ["pos_eme_roussel_prix_energie", "l1taxeb_pcf_tract_carburant"] → ["l1taxeb_pcf_tract_carburant"] | la page programme ne parle que de TVA sur gaz et électricité (lot 10) ; recodé sur le tract signé avec F. Roussel, 17/09/2026 (lot 01) |
| 103 | finances_depense_publique / candidat_edouard_philippe (programme) | citation_courte | en baissant la dépense plutôt qu’en augmentant les impôts → près de 150 milliards d'économies | citation absente de la page comptes publics, remplacée par un extrait exact (lot 09) |
| 104 | finances_depense_publique / candidat_edouard_philippe (programme) | proposition_anonymisee | Réaliser près de 150 milliards d’euros d’économies, pour moitié sur les dépenses sociales… → Réaliser près de 150 milliards d’euros d’économies, pour moitié sur les dépenses sociales, sans nouvel impôt. | citation absente de la page comptes publics, remplacée par un extrait exact (lot 09) |
| 105 | justice_peines_planchers / parti_horizons (declaration) | valeur | 1 → 2 | GUIDE §4 : programme du président (neutralité A3) |
| 106 | justice_peines_planchers / parti_horizons (declaration) | origine | declaration → programme | GUIDE §4 : programme du président (neutralité A3) |
| 107 | justice_peines_planchers / parti_horizons (programme) | proposition_anonymisee | Rétablir des peines minimales pour certaines violences, en récidive ou contre les déposit… → Rétablir les peines minimales, en particulier pour les violences graves et les atteintes aux forces de l'ordre, aux pom… | GUIDE §4 : programme du président (neutralité A3) |
| 108 | justice_peines_planchers / parti_horizons (programme) | citation_courte | nous avons défendu le rétablissement des peines minimales pour les violences commises en … → Le rétablissement des peines planchers. | GUIDE §4 : programme du président (neutralité A3) |
| 109 | justice_peines_planchers / parti_horizons (programme) | source_ids | ["pos_pp_cion_hor_albertini"] → ["pos_prison_philippe_justice"] | GUIDE §4 : programme du président (neutralité A3) |
| 110 | justice_alternatives_incarceration / candidat_edouard_philippe (programme) | valeur | -2 → -1 | mesure de sens contraire sans opposition explicite aux peines alternatives : -1 (GUIDE §7, lot 09) |
| 111 | justice_alternatives_incarceration / candidat_david_lisnard (programme) | valeur | -2 → -1 | opposition limitée aux aménagements décidés à l'audience, TIG généralisés pour les mineurs : -1 (lot 11) |
| 112 | justice_alternatives_incarceration / parti_horizons (promesse) | création | — → -1 : Prononcer des peines de prison courtes dès la première infraction et créer des places de prison dédiées aux courte… | GUIDE §4 : entrée programme manquante (neutralité A4) |
| 113 | justice_alternatives_incarceration / parti_renaissance (promesse) | création | — → -1 : Supprimer les aménagements de peine pour les multirécidivistes, ainsi que les remises de peine. | GUIDE §4 : entrée programme manquante (neutralité A4) |
| 114 | energie_nouveaux_reacteurs / parti_lr (declaration) | valeur | 1 → 2 | GUIDE §4 : programme 2026 du président de LR remplace la tribune 2025 (neutralité A4) |
| 115 | energie_nouveaux_reacteurs / parti_lr (declaration) | origine | declaration → programme | GUIDE §4 : programme 2026 du président de LR remplace la tribune 2025 (neutralité A4) |
| 116 | energie_nouveaux_reacteurs / parti_lr (programme) | proposition_anonymisee | Faire de la reconstruction d'un parc nucléaire la priorité, en commençant par prolonger l… → Construire les six réacteurs prévus dans les coûts et délais, puis en commander huit de plus si l'avancement est satisf… | GUIDE §4 : programme 2026 du président de LR remplace la tribune 2025 (neutralité A4) |
| 117 | energie_nouveaux_reacteurs / parti_lr (programme) | citation_courte | Notre priorité doit être de rebâtir un parc nucléaire → Construire les EPR2 dans les coûts et délais prévus | GUIDE §4 : programme 2026 du président de LR remplace la tribune 2025 (neutralité A4) |
| 118 | energie_nouveaux_reacteurs / parti_lr (programme) | source_ids | ["pos_th35_lr_tribune_energie_2025"] → ["pos_enr_retailleau_mesure_83"] | GUIDE §4 : programme 2026 du président de LR remplace la tribune 2025 (neutralité A4) |
| 119 | energie_nouveaux_reacteurs / parti_lr (programme) | date | 2025-07-02 → 2026-09-22 | GUIDE §4 : programme 2026 du président de LR remplace la tribune 2025 (neutralité A4) |
| 120 | energie_nouveaux_reacteurs / parti_horizons (declaration) | origine | declaration → programme | GUIDE §4 : texte du programme du président (neutralité A4) |
| 121 | energie_nouveaux_reacteurs / parti_horizons (programme) | proposition_anonymisee | Mettre en chantier quatorze nouveaux réacteurs nucléaires, dont la construction sera accé… → Lancer huit nouveaux réacteurs en plus des six déjà prévus, soit quatorze, aux côtés du développement des renouvelables. | GUIDE §4 : texte du programme du président (neutralité A4) |
| 122 | energie_nouveaux_reacteurs / parti_horizons (programme) | citation_courte | Nous mettrons en chantier 14 nouveaux réacteurs nucléaires → lancer 8 EPR supplémentaires, en plus des 6 déjà prévus, soit 14 nouveaux réacteurs | GUIDE §4 : texte du programme du président (neutralité A4) |
| 123 | energie_nouveaux_reacteurs / parti_horizons (programme) | source_ids | ["reg_prog_ensemble_legislatives_2024"] → ["pos_enr_philippe_energie"] | GUIDE §4 : texte du programme du président (neutralité A4) |
| 124 | energie_nouveaux_reacteurs / parti_horizons (programme) | date | 2024-06-20 → 2026-11-18 | GUIDE §4 : texte du programme du président (neutralité A4) |
| 125 | energie_eolien_terrestre / parti_lr (declaration) | origine | declaration → programme | GUIDE §4 : texte du programme du président (neutralité A4) |
| 126 | energie_eolien_terrestre / parti_lr (programme) | proposition_anonymisee | Arrêter les subventions publiques à l'éolien et au photovoltaïque et laisser le marché ar… → Ne plus accorder d'argent public aux nouveaux projets éoliens et solaires ; ceux qui sont rentables sans aide resteraie… | GUIDE §4 : texte du programme du président (neutralité A4) |
| 127 | energie_eolien_terrestre / parti_lr (programme) | citation_courte | Il n’y a donc aucune raison de continuer de les financer par des subventions publiques. → Plus un euro public pour de nouveaux projets éoliens et solaires | GUIDE §4 : texte du programme du président (neutralité A4) |
| 128 | energie_eolien_terrestre / parti_lr (programme) | source_ids | ["pos_th35_lr_tribune_energie_2025"] → ["pos_eol_retailleau_mesure_85"] | GUIDE §4 : texte du programme du président (neutralité A4) |
| 129 | energie_eolien_terrestre / parti_lr (programme) | date | 2025-07-02 → 2026-09-22 | GUIDE §4 : texte du programme du président (neutralité A4) |
| 130 | finances_depense_publique / parti_horizons (declaration) | origine | declaration → programme | GUIDE §4 : texte du programme du président (neutralité A4, lot 03) |
| 131 | finances_depense_publique / parti_horizons (programme) | proposition_anonymisee | Rétablir les comptes publics en baissant la dépense plutôt qu’en augmentant les impôts. → Réaliser près de 150 milliards d’euros d’économies, pour moitié sur les dépenses sociales, sans nouvel impôt. | GUIDE §4 : texte du programme du président (neutralité A4, lot 03) |
| 132 | finances_depense_publique / parti_horizons (programme) | citation_courte | en baissant la dépense plutôt qu’en augmentant les impôts → près de 150 milliards d'économies | GUIDE §4 : texte du programme du président (neutralité A4, lot 03) |
| 133 | finances_depense_publique / parti_horizons (programme) | source_ids | ["pos_fdp_horizons_discours_5_juillet_2026"] → ["pos_def3_philippe_comptes_publics"] | GUIDE §4 : texte du programme du président (neutralité A4, lot 03) |
| 134 | finances_depense_publique / parti_horizons (programme) | date | 2026-07-05 → 2026-11-18 | GUIDE §4 : texte du programme du président (neutralité A4, lot 03) |
| 135 | finances_depense_publique / parti_lr (declaration) | origine | declaration → programme | GUIDE §4 : l'entretien d'août 2026 ne chiffre rien ; programme du président (lot 05) |
| 136 | finances_depense_publique / parti_lr (programme) | proposition_anonymisee | Réduire la dépense publique, jugée excessive, plutôt que d’augmenter les impôts : l’État … → Réaliser 197 milliards d’euros d’économies d’ici 2032 en réduisant le fonctionnement et le périmètre de l’État, dont 14… | GUIDE §4 : l'entretien d'août 2026 ne chiffre rien ; programme du président (lot 05) |
| 137 | finances_depense_publique / parti_lr (programme) | citation_courte | il est pauvre parce qu’il dépense trop → Un État qui veut s'occuper de tout finit par ne plus honorer ses missions essentielles | GUIDE §4 : l'entretien d'août 2026 ne chiffre rien ; programme du président (lot 05) |
| 138 | finances_depense_publique / parti_lr (programme) | source_ids | ["pos_fdp_lr_retailleau_interview_aout_2026"] → ["pos_fdp_retailleau_trajectoire", "pos_fdp_retailleau_faire_moins"] | GUIDE §4 : l'entretien d'août 2026 ne chiffre rien ; programme du président (lot 05) |
| 139 | finances_depense_publique / parti_lr (programme) | date | 2026-08-26 → 2026-11-12 | GUIDE §4 : l'entretien d'août 2026 ne chiffre rien ; programme du président (lot 05) |
| 140 | finances_depense_publique / parti_ecologistes (declaration) | valeur | -1 → -2 | aligné sur une proposition équivalente codée -2 (neutralité A1) |
| 141 | energie_thermique_2035 / parti_lfi (programme) | valeur | 1 → 2 | mesure plus forte (devancer 2035) = +2, GUIDE §2 (neutralité A7) |
| 142 | energie_thermique_2035 / candidat_jean_luc_melenchon (programme) | valeur | 1 → 2 | idem parti (neutralité A7) |
| 143 | energie_thermique_2035 / parti_lr (declaration) | valeur | -2 → -1 | « remettre à plat » n'est pas « supprimer » : valeur la plus modérée (neutralité A7) |
| 144 | energie_thermique_2035 / candidat_bruno_retailleau (declaration) | valeur | -2 → -1 | « remettre à plat » n'est pas « supprimer » : valeur la plus modérée (neutralité A7) |
| 145 | energie_nouveaux_reacteurs / candidat_florian_philippot (programme) | valeur | 1 → 2 | plan massif de nouveau nucléaire = construire de nouveaux réacteurs, aligné sur Lisnard (neutralité A8) |
| 146 | energie_taxe_carbone / candidat_anasse_kazib (declaration) | valeur | -1 → -2 | opposition explicite à la taxe carbone elle-même (GUIDE §7, neutralité A10) |
| 147 | energie_taxe_carbone / candidat_dominique_de_villepin (programme) | valeur | 1 → — | couloir de prix du carburant, pas une hausse progressive (lot 03, neutralité A10) |
| 148 | energie_taxe_carbone / candidat_dominique_de_villepin (programme) | statut | verifie → a_verifier | couloir de prix du carburant, pas une hausse progressive (lot 03, neutralité A10) |
| 149 | energie_taxe_carbone / candidat_dominique_de_villepin (programme) | origine | programme → — | couloir de prix du carburant, pas une hausse progressive (lot 03, neutralité A10) |
| 150 | energie_taxe_carbone / candidat_dominique_de_villepin (None) | date | 2026-11-20 → — | couloir de prix du carburant, pas une hausse progressive (lot 03, neutralité A10) |
| 151 | finances_impot_hauts_patrimoines / candidat_eric_zemmour (programme) | valeur | -2 → -1 | mesure de sens contraire (supprimer l'impôt existant) = -1, GUIDE §7 (neutralité A12) |
| 152 | justice_videosurveillance_algo / parti_lr (programme) | — | maintenu | neutralité A6 : +1 maintenu, « vision par ordinateur » sans caméras de l'espace public ni pérennisation explicites (contre +2 pour « rendre permanente ») |
| 153 | justice_mineurs / parti_lr (programme) | — | maintenu | neutralité A9 : +1 maintenu, soutien indirect (réviser la Constitution pour permettre la réforme) sans contenu détaillé |
| 154 | justice_peines_planchers / parti_ecologistes (declaration) | — | maintenu | neutralité A2 : -2 maintenu (amendement de suppression déposé) contre -1 pour un refus de vote |
| 155 | justice_alternatives_incarceration / candidat_natacha_polony (programme) | — | maintenu | neutralité A5 : -1 maintenu ; Philippe et Lisnard ramenés à -1 (règle §7 appliquée à tous) |
| 156 | energie_marche_europeen / parti_rn (declaration) | date | 2025-06-16 → 2023-10-19 | la citation vient du communiqué du 19/10/2023 ; le sous-amendement 762 reste en complément (lots 02, 06) |
| 157 | energie_marche_europeen / parti_rn (declaration) | — | maintenu | +2 maintenu : « rétablir un système français de fixation du prix » est la mesure de l'intitulé |
| 158 | energie_marche_europeen / candidat_marine_le_pen (declaration) | — | maintenu | +2 maintenu : « La France fixera elle-même son prix intérieur » est la mesure de l'intitulé (verdict +1 contesté) |
| 159 | finances_depense_publique / parti_rn (programme) | source_ids | — → + pos_effp_lepen_contre_budget_2026 | établit que le contre-budget est présenté avec J. Bardella, président du RN (lot 04) |
| 160 | finances_depense_publique / candidat_antoine_mikolajczak (programme) | proposition_anonymisee | Réduire la dépense de 46 milliards d’euros en 2027, surtout en renonçant à des revalorisa… → Réduire la dépense de 46 milliards d’euros en 2027 sans coupes aveugles, tout en réinvestissant 32 milliards. | « en renonçant à des revalorisations » absent de la page (lot 04) |
| 161 | finances_impot_hauts_patrimoines / parti_ps (declaration) | date | 2026-09-24 → 2026-10-01 | page datée du 1/10/2026 ; « l'une des priorités » était une extrapolation (lot 04) ; +2 maintenu (mesure nommée, et vote du groupe) |
| 162 | finances_impot_hauts_patrimoines / parti_ps (declaration) | proposition_anonymisee | Faire de l'impôt minimum sur les très grandes fortunes l'une des priorités de recettes du… → Instaurer l'impôt minimum sur les très grandes fortunes, parmi d'autres recettes de justice fiscale. | page datée du 1/10/2026 ; « l'une des priorités » était une extrapolation (lot 04) ; +2 maintenu (mesure nommée, et vote du groupe) |
| 163 | energie_marche_europeen / parti_ps (programme) | date | 2026-08-11 → 2026-06-11 | date de publication, et non de mise à jour (lot 05) ; +2 maintenu : sortir l'électricité de la logique de marché est la mesure |
| 164 | energie_taxe_carbone / parti_ps (programme) | proposition_anonymisee | Construire une fiscalité du carbone progressive, compensée par une baisse des impôts des … → Construire une fiscalité écologique et du carbone, compensée par une baisse des impôts qui pèsent sur les classes popul… | « progressive » et l'exclusion des ménages modestes ajoutées à tort (lot 05) |
| 165 | energie_taxe_carbone / parti_udr (declaration) | proposition_anonymisee | Ramener la TVA sur les carburants de 20 % à 5,5 %. → Ramener la TVA sur les carburants à 5,5 %. | « de 20 % » absent de la source (lot 06) |
| 166 | justice_peines_planchers / parti_lfi (declaration) | date | 2026-11-12 → 2026-11-18 | la citation vient de l'intervention en commission du 18/11/2026 (lot 07) |
| 167 | justice_peines_planchers / parti_modem (declaration) | statut | verifie → a_verifier | groupe « globalement pas favorable » au texte : position mixte (lot 07) |
| 168 | finances_impot_hauts_patrimoines / parti_horizons (programme) | date | 2026-11-30 → 2026-11-18 | citation de la page comptes publics du 18/11/2026 (lot 09) |
| 169 | finances_impot_hauts_patrimoines / parti_horizons (programme) | source_ids | - reg_prog_philippe_2027 → retirée | la page programme dit « Aucun nouvel impôt » : citation non mot pour mot (lot 10) |
| 170 | finances_impot_hauts_patrimoines / candidat_edouard_philippe (programme) | source_ids | - reg_prog_philippe_2027 → retirée | idem (lot 10) |
| 171 | justice_peines_planchers / candidat_david_lisnard (programme) | valeur | 2 → 1 | planchers limités aux récidivistes, sans dérogation motivée explicite : +1 (lot 11) |
| 172 | finances_effectifs_fp / candidat_nathalie_arthaud (programme) | proposition_anonymisee | Refuser les suppressions d’emplois de l’État et des collectivités et créer tout de suite … → Créer tout de suite des centaines de milliers d’emplois publics dans les hôpitaux, les Ehpad, l’éducation et les transp… | « refuser les suppressions d'emplois » absent de la brochure (lot 11) ; -2 maintenu (proposition inverse, GUIDE §2) |
| 173 | finances_effectifs_fp / candidat_fabien_roussel (programme) | — | maintenu | -2 maintenu : recrutements massifs chiffrés = proposition inverse (GUIDE §2), cohérent avec LFI, NFP et Arthaud |
| 174 | finances_impot_hauts_patrimoines / parti_pcf (vote) | statut | verifie → a_verifier | groupe GDR pluripartite, votants non identifiés comme PCF (GUIDE §4, lots 05, 06, 07) |
| 175 | justice_alternatives_incarceration / parti_pcf (vote) | statut | verifie → a_verifier | groupe GDR pluripartite, votants non identifiés comme PCF (GUIDE §4, lots 05, 06, 07) |
| 176 | finances_impots_production / parti_pcf (vote) | statut | verifie → a_verifier | groupe GDR pluripartite, votants non identifiés comme PCF (GUIDE §4, lots 05, 06, 07) |
| 177 | energie_thermique_2035 / parti_udr (vote) | statut | verifie → a_verifier | 2 votants sur 16 membres : vote non représentatif (lot 08) |
| 178 | energie_eolien_terrestre / parti_udr (vote) | statut | verifie → a_verifier | 2 votants sur 16 membres : vote non représentatif (lot 06) |
| 179 | source pos_iprod_an_cr_15012026 | type | vote_parlementaire → rapport_institutionnel | compte rendu de séance, pas une page de scrutin (lot 07) |
| 180 | source pos_th35_an_amdt_12 | type | vote_parlementaire → texte_juridique | texte d'amendement, pas une page de scrutin (lot 08) |
| 181 | energie_marche_europeen / arguments_pour[1] | texte | Au premier semestre 2026, un ménage français payait son électricité 0,2485 €/kWh toutes t… → Au premier semestre 2026, un ménage français payait son électricité 0,2485 €/kWh toutes taxes (euros courants), contre … | fait et interprétation séparés, euros courants précisés (neutralité B17) ; chaque chiffre a sa source (Eurostat, RTE) (lots 01, 02) |
| 182 | energie_thermique_2035 / arguments_pour[1] | texte | Une voiture vendue roule longtemps : en 2025, 30 % du parc avait plus de 15 ans selon le … → Une voiture vendue roule longtemps : en 2025, 30 % du parc avait plus de 15 ans selon le Haut Conseil pour le climat. S… | le HCC raisonne sur les ventes jusqu'en 2035, pas après ; extrapolation retirée (lot 12) |
| 183 | energie_thermique_2035 / arguments_pour[1] | source_ids | ["ene_hcc_avis_snbc3_2026", "ene_rte_bp2025"] → ["ene_hcc_avis_snbc3_2026"] | le HCC raisonne sur les ventes jusqu'en 2035, pas après ; extrapolation retirée (lot 12) |
| 184 | energie_thermique_2035 / arguments_pour[0] | texte | Les transports sont le secteur le moins décarboné : 122,9 MtCO₂e en 2025, à peine sous le… → Les transports sont le secteur le moins décarboné : 122,9 MtCO₂e en 2025, à peine 2 % sous leur niveau de 1990 selon le… | la fiche SECTEN donne 125,4 à la fois pour 1990 et 2024, contradiction avec « -2 % depuis 1990 » (lot 09) |
| 185 | energie_thermique_2035 | consensus_note | Le Haut Conseil pour le climat, instance d'experts indépendants, estime qu'un calendrier … → Le Haut Conseil pour le climat, instance d'experts indépendants, estime qu'un calendrier clair de sortie des énergies f… | une seule instance lue : niveau indicatif (lot 12) |
| 186 | energie_taxe_carbone / arguments_contre[0] | texte | Le Haut Conseil pour le climat relève que les ménages modestes n'ont pas les moyens de ch… → Le Haut Conseil pour le climat relève que les ménages modestes n'ont pas les moyens de changer d'équipement : seuls 12 … | l'inférence n'est plus attribuée au HCC (lot 12) |
| 187 | energie_nouveaux_reacteurs | consensus_source_ids | ["ene_rte_fe2050", "ene_rte_bp2025", "ene_ccomptes_epr_2025"] → ["ene_rte_fe2050", "ene_rte_bp2025", "ene_ccomptes_epr_2025", "ene_ccomptes_epr_2025_cp"] | la rentabilité « inconnue » est dans le communiqué de la Cour (lot 08) |
| 188 | energie_marche_europeen | contexte | La France est reliée à ses voisins par environ 20 GW d'interconnexions et ses prix de gro… → La France est reliée à ses voisins par environ 20 GW d'interconnexions et ses prix de gros se forment dans le marché eu… | contexte trop long (neutralité B22) |
| 189 | energie_nouveaux_reacteurs | contexte | Le nucléaire a fourni 68,1 % de l'électricité produite en France métropolitaine en 2025. … → Le nucléaire a fourni 68,1 % de l'électricité produite en France métropolitaine en 2025. La programmation pluriannuelle… | contexte trop long (neutralité B22) |
| 190 | indicateur energie_emissions_transports | serie | point 1990 retiré | point 1990 contradictoire dans la source (125,4 = 2024, mais « -2 % depuis 1990 ») : retiré (lot 09) |
| 191 | indicateur energie_emissions_transports | note_methodo | Citepa, SECTEN 2026 (fiche du ministère, p. 14) : secteur des transports (routier, aérien… → Citepa, SECTEN 2026 (fiche du ministère, p. 14) : secteur des transports (routier, aérien et maritime domestiques, ferr… | point 1990 contradictoire dans la source (125,4 = 2024, mais « -2 % depuis 1990 ») : retiré (lot 09) |
| 192 | indicateur finances_impots_production_pib | source_ids | ["fin_eurostat_impots_production_d29", "fin_ipp_rapport_60_impots_production"] → ["fin_eurostat_impots_production_d29"] | les valeurs viennent d'Eurostat, pas du rapport IPP (lot 10) |
| 193 | finances_depense_publique / arguments_pour[2] | texte | Des baisses ciblées sont possibles sans dégrader le service : la Cour cite le Portugal, o… → Des baisses ciblées sont possibles sans dégrader le service : la Cour cite le Portugal, où la dépense publique d'éducat… | périodes différentes rendues explicites (neutralité B16) |
| 194 | finances_depense_publique / arguments_contre[1] | texte | Près de la moitié de la dépense publique finance les retraites (26 %) et la santé (20 %),… → Près de la moitié de la dépense publique finance les retraites (26 %) et la santé (20 %), ses deux premiers postes : ba… | inférence atténuée (lot 05) |
| 195 | finances_depense_publique | consensus_note | Le niveau souhaitable de dépense publique dépend de choix collectifs (ce qui est financé … → Le niveau souhaitable de dépense publique dépend de choix collectifs (ce qui est financé par l'impôt ou laissé au privé… | thèse non établie telle quelle par le rapport (lots 11, 12) |
| 196 | finances_deficit_3pct / arguments_contre[1] | texte | L'effort serait inhabituel : selon la Cour des comptes, revenir sous 3 % dès 2029 exigera… → L'effort serait important : selon la Cour des comptes, revenir sous 3 % dès 2029 exigerait de baisser la dépense primai… | « inhabituel » contredisait la Cour (« pas inédite ») (lot 12) |
| 197 | finances_deficit_3pct / arguments_contre[1] | texte | L'effort serait important : selon la Cour des comptes, revenir sous 3 % dès 2029 exigerai… → L'effort serait important : selon la Cour des comptes, revenir sous 3 % dès 2029 exigerait de baisser la dépense primai… | idem |
| 198 | finances_deficit_3pct | consensus_note | La Cour des comptes (rapport de juin 2026) juge le retour sous 3 % indispensable et urgen… → La Cour des comptes (rapport de juin 2026) juge le retour sous 3 % « indispensable » et presse le Gouvernement de préci… | formulation alignée sur la source (lots 05, 12) |
| 199 | finances_deficit_3pct | consensus_note | La Cour des comptes (rapport de juin 2026) juge le retour sous 3 % « indispensable » et p… → La Cour des comptes (rapport de juin 2026) juge le retour sous 3 % « indispensable » et presse le Gouvernement de préci… | non établi par la source OFCE (lots 05, 11) |
| 200 | finances_impot_hauts_patrimoines | consensus_note | Les économistes divergent. Les travaux de l'IPP et du CAE établissent une baisse du taux … → Les économistes divergent. Les travaux de l'IPP cités par le Sénat montrent une baisse du taux effectif d'imposition au… | attribution corrigée (lot 01) |
| 201 | finances_impots_production / arguments_pour[1] | texte | L'écart avec nos voisins reste large : en 2025, les autres impôts sur la production repré… → Les baisses passées n'ont pas comblé le retard : de 2015 à 2025, l'écart avec l'Allemagne n'est passé que de 3,9 à 3,5 … | « partiellement réduit » faux pour la moyenne UE (lot 02) ; répétition du contexte et « nos voisins » retirés (neutralité B18) |
| 202 | finances_impots_production / arguments_contre[1] | nature | valeur → fait | cœur factuel (compensation par une part de TVA) (neutralité B18) |
| 203 | finances_impots_production / parti_rn (vote) | proposition_anonymisee | A voté pour l'article poursuivant la suppression progressive de la CVAE (budget 2026, jan… → A voté pour l'article poursuivant la suppression progressive de la CVAE (budget 2026, janvier 2026) (article finalement… | cohérence avec le contexte (neutralité B18) |
| 204 | finances_impots_production / parti_renaissance (vote) | proposition_anonymisee | A voté pour l'article poursuivant la suppression progressive de la CVAE (budget 2026, jan… → A voté pour l'article poursuivant la suppression progressive de la CVAE (budget 2026, janvier 2026) (article finalement… | cohérence avec le contexte (neutralité B18) |
| 205 | finances_impots_production / parti_lfi (vote) | proposition_anonymisee | A voté contre l'article poursuivant la suppression progressive de la CVAE (budget 2026, j… → A voté contre l'article poursuivant la suppression progressive de la CVAE (budget 2026, janvier 2026) (article finaleme… | cohérence avec le contexte (neutralité B18) |
| 206 | finances_impots_production / parti_ps (vote) | proposition_anonymisee | A voté contre l'article poursuivant la suppression progressive de la CVAE (budget 2026, j… → A voté contre l'article poursuivant la suppression progressive de la CVAE (budget 2026, janvier 2026) (article finaleme… | cohérence avec le contexte (neutralité B18) |
| 207 | finances_impots_production / parti_lr (vote) | proposition_anonymisee | A voté pour l'article poursuivant la suppression progressive de la CVAE (budget 2026, jan… → A voté pour l'article poursuivant la suppression progressive de la CVAE (budget 2026, janvier 2026) (article finalement… | cohérence avec le contexte (neutralité B18) |
| 208 | finances_impots_production / parti_ecologistes (vote) | proposition_anonymisee | A voté contre l'article poursuivant la suppression progressive de la CVAE (budget 2026, j… → A voté contre l'article poursuivant la suppression progressive de la CVAE (budget 2026, janvier 2026) (article finaleme… | cohérence avec le contexte (neutralité B18) |
| 209 | finances_impots_production / parti_modem (vote) | proposition_anonymisee | A voté pour l'article poursuivant la suppression progressive de la CVAE (budget 2026, jan… → A voté pour l'article poursuivant la suppression progressive de la CVAE (budget 2026, janvier 2026) (article finalement… | cohérence avec le contexte (neutralité B18) |
| 210 | finances_impots_production / parti_horizons (vote) | proposition_anonymisee | A voté pour l'article poursuivant la suppression progressive de la CVAE (budget 2026, jan… → A voté pour l'article poursuivant la suppression progressive de la CVAE (budget 2026, janvier 2026) (article finalement… | cohérence avec le contexte (neutralité B18) |
| 211 | justice_cannabis / arguments_contre[0] | texte | Les effets sanitaires observés à l'étranger inquiètent : l'Académie nationale de médecine… → Les effets sanitaires observés à l'étranger inquiètent : l'Académie nationale de médecine relève en Ontario (Canada) un… | phrase cassée (neutralité B14) |
| 212 | justice_cannabis / arguments_contre[1] | texte | La légalisation n'a pas fait disparaître le marché illégal et a pu accroître l'usage : se… → La légalisation n'a pas fait disparaître le marché illégal et a pu accroître l'usage : selon l'Académie de médecine, la… | le CAE dit « uniquement » chez les 45-65 ans (lot 01) |
| 213 | justice_cannabis / arguments_pour[1] | texte | Un marché légal rapporterait au lieu de coûter : le Conseil d'analyse économique (2019) e… → Un marché légal sous monopole public permettrait, selon le Conseil d'analyse économique (2019), d'assécher les trafics … | argument le plus fort du CAE (trafics, mineurs) ajouté au camp « pour » (neutralité B14) |
| 214 | justice_cannabis / arguments_pour[1] | texte | Un marché légal sous monopole public permettrait, selon le Conseil d'analyse économique (… → Un marché légal sous monopole public permettrait, selon le Conseil d'analyse économique (2019), d'assécher les trafics … | longueur |
| 215 | justice_places_prison | contexte | Au 1er novembre 2026, 91 511 personnes étaient détenues pour 63 434 places (densité de 14… → Au 1er novembre 2026, 91 511 personnes étaient détenues pour 63 434 places (densité de 144,3 %, 179,5 % dans les maison… | argument « contre » placé dans le contexte (neutralité B15) |
| 216 | justice_places_prison | contexte | Au 1er novembre 2026, 91 511 personnes étaient détenues pour 63 434 places (densité de 14… → Au 1er novembre 2026, 91 511 personnes étaient détenues pour 63 434 places (densité de 144,3 %, 179,5 % dans les maison… | coût déjà donné dans contre[1] (neutralité B15) |
| 217 | justice_mineurs / arguments_contre[1] | texte | La sévérité dissuade peu les jeunes : les travaux recensés par l'IPP ne trouvent pas de c… → Rien n'indique une aggravation qui imposerait de durcir la règle : le nombre de mineurs dont les juges des enfants sont… | volet IPP « avant/après la majorité » introuvable dans la note 105 (lots 10, 12) : retiré |
| 218 | justice_mineurs / arguments_contre[1] | source_ids | ["jus_ipp_note105_peines_planchers", "jus_rsj2026_juridictions_mineurs"] → ["jus_rsj2026_juridictions_mineurs"] | volet IPP « avant/après la majorité » introuvable dans la note 105 (lots 10, 12) : retiré |
| 219 | justice_mineurs | contexte | Un mineur ne peut pas être condamné à plus de la moitié de la peine encourue par un majeu… → Un mineur encourt au plus la moitié de la peine d'un majeur ; pour un mineur de plus de 16 ans, le tribunal peut écarte… | contexte trop long (neutralité B22) |
| 220 | justice_alternatives_incarceration | contexte | Depuis la loi du 23 mars 2019 (« bloc-peine »), une peine de prison ferme de moins de six… → Depuis la loi du 23 mars 2019 (« bloc-peine »), une peine de prison ferme de moins de six mois doit être aménagée sauf … | contexte trop long (neutralité B22) |
| 221 | justice_alternatives_incarceration | contexte | Depuis la loi du 23 mars 2019 (« bloc-peine »), une peine de prison ferme de moins de six… → Depuis la loi du 23 mars 2019 (« bloc-peine »), une peine de prison ferme de moins de six mois doit être aménagée sauf … | idem |
| 222 | justice_videosurveillance_algo | contexte | La loi du 19 mai 2023 (Jeux olympiques) a autorisé à titre expérimental l'analyse par alg… → La loi du 19 mai 2023 (Jeux olympiques) a autorisé à titre expérimental l'analyse par algorithme des images de vidéosur… | terme administratif connoté (neutralité B21) |
| 223 | justice_videosurveillance_algo / parti_renaissance (programme) | proposition_anonymisee | Rendre permanente l'analyse automatisée des images de vidéoprotection, avec des règles cl… → Rendre permanente l'analyse automatisée des images de vidéosurveillance, avec des règles claires pour protéger les libe… | neutralité B21 |
| 224 | justice_videosurveillance_algo / candidat_gabriel_attal (programme) | proposition_anonymisee | Rendre permanente l'analyse automatisée des images de vidéoprotection, avec des règles cl… → Rendre permanente l'analyse automatisée des images de vidéosurveillance, avec des règles claires pour protéger les libe… | neutralité B21 |
| 225 | justice_videosurveillance_algo / parti_horizons (programme) | proposition_anonymisee | Utiliser la vidéoprotection assistée par intelligence artificielle pour identifier les au… → Utiliser la vidéosurveillance assistée par intelligence artificielle pour identifier les auteurs de violences et les cr… | neutralité B21 |
| 226 | justice_videosurveillance_algo / candidat_edouard_philippe (programme) | proposition_anonymisee | Utiliser la vidéoprotection assistée par intelligence artificielle pour identifier les au… → Utiliser la vidéosurveillance assistée par intelligence artificielle pour identifier les auteurs de violences et les cr… | neutralité B21 |
| 227 | finances_depense_publique / parti_lfi (programme) | proposition_anonymisee | Refuser les coupes budgétaires et engager 81,7 milliards d’euros de dépenses nouvelles en… → Refuser les coupes budgétaires et engager environ 80 milliards d’euros de dépenses nouvelles en 2027, financées par env… | chiffres signature arrondis (neutralité C) |
| 228 | finances_depense_publique / candidat_jean_luc_melenchon (programme) | proposition_anonymisee | Refuser les coupes budgétaires et engager 81,7 milliards d’euros de dépenses nouvelles en… → Refuser les coupes budgétaires et engager environ 80 milliards d’euros de dépenses nouvelles en 2027, financées par env… | chiffres signature arrondis (neutralité C) |
| 229 | justice_places_prison / candidat_eric_zemmour (programme) | proposition_anonymisee | Construire 100 000 places de prison en 24 mois. → Construire 100 000 places de prison en deux ans. | formule signature atténuée (neutralité C) |
| 230 | candidats.json / parti_place_publique | statut_source_ids | - l1pp_an_depute_rousseau, l1pp_an_depute_houlie → retirées | fiches de député sans information sur Place publique (lot 06) |

## 4. Éléments non contre-vérifiés

- **Inaccessibles (11)** : communiqué du Parlement européen sur les normes CO₂ des voitures
  (`ene_pe_position_co2_voitures_2026`, HTTP 403). Restent sans contre-vérification : l'argument
  `energie_thermique_2035` contre[2] et la mention du communiqué dans les 10 positions de vote du 15/12/2026. Ces
  votes reposent sur `pos_th35_pe_votes_20261215` (fichier de l'API du Parlement, totaux 363/189/102 vérifiés au
  lot 02). Le détail par groupe français n'a pas été contre-vérifié sur une page de vote par appel nominal.
- **Lots manquants** : aucun.
- **Non relu en détail** : les pages 13 et 31 de l'avis du HCC (lot 12), la date de dépôt de certains amendements
  (lisible, non reportée), les dates de modification des pages Debout la France (métadonnées seulement), et la date
  du dossier MoDem (« octobre 2026 »).
- **Recontrôlé par l'intégrateur** sur copie locale : la citation NFP « Lancer le rattrapage des postes manquants de
  fonctionnaires » est bien dans le programme NFP de 2024 (`reg_prog_nfp_legislatives_2024`). Le verdict
  « incorrect » ne visait que l'article de presse. Recontrôlés aussi : les citations Place publique (« Notre vision
  pour la France »), et la note de la Cour des comptes de décembre 2026 (régulation carcérale, nombre « soutenable »,
  « neuf à 19 points »).

## 5. Relecture de neutralité : constats et traitement

| # | Constat | Traitement |
|---|---|---|
| A1 | Attal +1 / Philippe +2 sur la même mesure ; Écologistes -1 / Kazib -2 | Corrigé : Attal et Renaissance à +2, Écologistes à -2 |
| A2 | Renaissance -1 / Écologistes -2 (peines planchers) | Maintenu : les Écologistes ont déposé un amendement de suppression, Renaissance refuse seulement de voter le texte |
| A3, A4 | Règle §4 non appliquée (Horizons, Renaissance, LR) | Corrigé (6 copies du programme du dirigeant) |
| A5 | Polony -1 / Lisnard et Philippe -2 | Corrigé en sens inverse : la règle §7 donne -1 aux trois |
| A6 | LR +1 / Renaissance +2 (vidéosurveillance) | Maintenu : LR ne vise ni l'espace public ni la pérennisation |
| A7 | LFI +1 pour une mesure plus forte ; LR -2 pour « remettre à plat » | Corrigé : LFI +2, LR -1 |
| A8 | Philippot +1 / Lisnard +2 (réacteurs) | Corrigé : Philippot +2 |
| A9 | LR +1 (mineurs) | Maintenu : soutien indirect (révision constitutionnelle). Attal reste à +2, verdict « +1 » du lot 01 contesté |
| A10 | Kazib -1 ; Villepin +1 fragile | Corrigé : Kazib -2, Villepin `a_verifier` |
| A11 | Règle « aucun nouvel impôt = -1 » appliquée de façon inégale | En partie : règle écrite dans GUIDE §7 (l'engagement doit exclure littéralement la mesure) et propositions explicitées. **Non étendu** à Retailleau, Lisnard, Zemmour, Dupont-Aignan et Philippot faute de source lue : décision utilisateur |
| A12 | Zemmour -2 | Corrigé : -1 |
| A13 | Votes de rejet asymétriques | Règle écrite (GUIDE §2) : rejeter un amendement contraire = ±1, texte portant sur la mesure = ±2 ; les codages existants sont conformes |
| B14 | Cannabis : phrase cassée, argument « pour » le plus fort absent | Corrigé |
| B15 | Prisons : argument dans le contexte, doublon du plan 15 000 | Corrigé |
| B16 | Portugal : périodes PISA | Précisé dans le texte |
| B17 | Marché européen pour[1] : fait mêlé d'interprétation | Corrigé (euros courants, interprétation séparée) |
| B18 | Impôts de production : nature, doublon, votes d'un article non retenu | Corrigé (nature « fait », argument réécrit, mention ajoutée aux 7 votes) |
| B19 | Grands patrimoines : pour[2] = estimation du concepteur | **Non traité** : aucune estimation indépendante haute dans les sources lues. La fourchette 2-3 / 15-25 Md€ du Sénat est dans contre[2] et dans le consensus |
| B20 | Mineurs : « valeur » d'un côté, « fait » de l'autre | **Non traité** : pas de source lue sur les crimes graves des 16-17 ans. Le contre[1] a été réécrit |
| B21 | « vidéoprotection » | Corrigé (contexte et propositions) |
| B22 | Contextes trop longs | 4 contextes resserrés |
| C | Chiffres signature (81,7 / 106,4 ; 100 000 en 24 mois ; 1,60 €) | Arrondis ou atténués. « Thorium » conservé (c'est la mesure) |
| D23-25 | Moindre couverture de la gauche non-LFI et du camp « contre » sur le cannabis | **Non traité** : demande de nouvelles recherches de positions (phase suivante). Liste des cases en §6 |
| 26 | candidats.json | Rien à corriger |

## 6. Nouveaux totaux de positions

Promesses (`programme` ou `declaration`, copies `via_parti` comprises) : **237 vérifiées** (inchangé : 2 passages en `a_verifier`, Villepin et MoDem,
compensés par 2 entrées de parti créées par la règle §4), **68 à vérifier** (+2), **157 non positionnées**.
Votes : **69 vérifiés** (-5), **5 à vérifier** (+5).

Promesses par entité (entre parenthèses : écart avec l'état avant la phase 4) :

| Entité | vérifiées | à vérifier | non positionnées |
|---|---|---|---|
| candidat_anasse_kazib | 2 (+0) | 1 (+0) | 13 (+0) |
| candidat_antoine_mikolajczak | 3 (+0) | 0 (+0) | 13 (+0) |
| candidat_bruno_retailleau | 12 (+0) | 2 (+0) | 2 (+0) |
| candidat_clara_egger | 0 (+0) | 0 (+0) | 16 (+0) |
| candidat_david_lisnard | 8 (+0) | 2 (+0) | 6 (+0) |
| candidat_delphine_batho | 1 (+0) | 1 (+0) | 14 (+0) |
| candidat_dominique_de_villepin | 8 (-1) | 2 (+1) | 6 (+0) |
| candidat_edouard_philippe | 13 (+0) | 1 (+0) | 2 (+0) |
| candidat_eric_zemmour | 9 (+0) | 2 (+0) | 5 (+0) |
| candidat_fabien_roussel | 6 (+0) | 2 (+0) | 8 (+0) |
| candidat_florian_philippot | 9 (+0) | 1 (+0) | 6 (+0) |
| candidat_gabriel_attal | 14 (+0) | 1 (+0) | 1 (+0) |
| candidat_jean_luc_melenchon | 14 (+0) | 2 (+0) | 0 (+0) |
| candidat_juan_branco | 5 (+0) | 5 (+0) | 6 (+0) |
| candidat_marine_le_pen | 12 (+0) | 4 (+0) | 0 (+0) |
| candidat_natacha_polony | 2 (+0) | 4 (+0) | 10 (+0) |
| candidat_nathalie_arthaud | 2 (+0) | 3 (+0) | 11 (+0) |
| candidat_nicolas_dupont_aignan | 12 (+0) | 0 (+0) | 4 (+0) |
| candidat_raphael_glucksmann | 6 (+0) | 5 (+0) | 4 (+0) |
| parti_ecologistes | 9 (+0) | 4 (+0) | 1 (+0) |
| parti_horizons | 13 (+1) | 1 (+0) | 1 (+0) |
| parti_lfi | 14 (+0) | 1 (+0) | 0 (+0) |
| parti_lr | 11 (+0) | 2 (+0) | 2 (+0) |
| parti_modem | 4 (-1) | 3 (+1) | 6 (+0) |
| parti_pcf | 4 (+0) | 4 (+0) | 6 (+0) |
| parti_place_publique | 6 (+0) | 5 (+0) | 5 (+0) |
| parti_ps | 8 (+0) | 4 (+0) | 1 (+0) |
| parti_renaissance | 14 (+1) | 1 (+0) | 0 (+0) |
| parti_rn | 12 (+0) | 3 (+0) | 0 (+0) |
| parti_udr | 4 (+0) | 2 (+0) | 8 (+0) |

Les cases les moins couvertes restent celles de Place publique et de Glucksmann, du PCF, de l'UDR et des petits
candidats (Egger, Kazib, Mikolajczak, Batho, Arthaud, Polony). Sur `finances_deficit_3pct`, toute la gauche et le
RN restent à vérifier. Sur `justice_cannabis`, ce sont le RN, LR et Renaissance.

## 7. Limites de la vérification

- Un vérificateur a lu une source à la fois. La cohérence d'ensemble d'une fiche repose donc sur la relecture de
  neutralité et sur l'intégration.
- Plusieurs valeurs ±1 / ±2 restent des jugements (marché européen RN, PS et Le Pen à +2, Écologistes +2 sur
  l'éolien, vote Retailleau de 2023 sur la loi d'accélération du nucléaire). Ils sont tranchés selon GUIDE §2 et
  §7 et motivés dans le journal, mais un autre lecteur pourrait coder ±1.
- Les dates des pages web de campagne sont souvent des dates de mise à jour (pages Attal « mises à jour le
  19/12/2026 »). La date d'une position est celle de la page qui porte la citation, quand elle existe.
- Le statut `sans_objet` des partis (`statut_declaration`) est une convention du schéma : il ne dépend pas des
  sources citées. Celles-ci n'établissent que l'existence du parti ou du groupe.
- Aucun nouvel élément n'a été recherché. Les lacunes de couverture (§6) demandent une nouvelle passe de
  recherche de positions.

## Annexe : partis des candidats « sans parti » (résumé de `docs/phase4/partis_petits_candidats.md`)

Pour les 12 candidats dont le parti n'est pas au registre, une à trois pages officielles ont été lues par parti, sans
recherche de positions. Seuls **Reconquête, Lutte ouvrière, Génération écologie, Équinoxe et Nouvelle Énergie** ont
des textes de parti plausiblement distincts de ceux du candidat. Debout la France et Les Patriotes ont un projet de
parti qui est déjà le programme du candidat. Révolution permanente, Solution démocratique, Les Ruches, La France
humaniste et le mouvement de Polony n'ont pas de texte de parti distinct. Le candidat n'est pas le dirigeant de son
parti pour Équinoxe (présidente : A. de Montgolfier). Il reste à trancher si un mouvement « sans parti » peut servir
de parti pour `via_parti`. Ordre de travail conseillé : Génération écologie, Lutte ouvrière, Équinoxe, Nouvelle
Énergie, Reconquête.
