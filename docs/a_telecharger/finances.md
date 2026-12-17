# Fichiers à télécharger ou pages à lire à la main — périmètre « finances »

Recherche du 2026-12-17. Ces documents n'ont pas pu être lus (accès bloqué, erreur 403/404, protection anti-robot)
ou n'ont été lus que de seconde main. Tant qu'ils ne sont pas lus, la donnée correspondante reste absente ou
repose sur la source indiquée dans `content/sources/finances.json`.

| # | URL | Ce qu'il faut y lire | Pour quel champ |
|---|---|---|---|
| 1 | https://www.budget.gouv.fr/reperes/loi_de_finances/articles/chiffres-cles-budget-etat-2026 (bloqué par une protection anti-robot) | Chiffres clés de la LFI 2026 : dépenses nettes du budget général, recettes nettes, solde | Recouper `finances_reference_budget_etat` (aujourd'hui 452,7 Md€ lu dans le rapport général AN sur le PLF 2027) ; un moteur de recherche résume cette page avec « charges nettes 458 859 M€ », chiffre non vérifié dont le périmètre diffère peut-être |
| 2 | Légifrance, loi n° 2026-103 du 19 février 2026 de finances pour 2026 (article d'équilibre, état B, article 11 sur la CVAE) | Montant voté des dépenses du budget général ; contenu exact de l'article 11 (CVAE) | `finances_reference_budget_etat` ; contexte de `finances_impots_production` (la LF 2026 a-t-elle seulement renoncé à la baisse prévue pour 2026, ou modifié le calendrier de suppression à 2030 ? Le Sénat écrit « suppression … enfin annulée », service-public.gouv.fr annonce toujours 2030) |
| 3 | https://www.assemblee-nationale.fr/dyn/17/dossiers/PLF_2027 (à relire après le 18 décembre 2026) | Résultat des motions de censure en lecture définitive, adoption définitive, saisine du Conseil constitutionnel | Contexte de `finances_deficit_3pct`, `finances_depense_publique`, `finances_effectifs_fp` ; quand la LFI 2027 sera promulguée, ajouter 2027 à `finances_reference_budget_etat` |
| 4 | https://www.oecd.org/en/publications/government-at-a-glance-2025_0efd0bcd-en/full-report/employment-in-general-government_dafcfac5.html (erreur 403) | Part de l'emploi public dans l'emploi total (France, Allemagne, Italie, Espagne, Suède, moyenne OCDE), année 2023 ; tableau StatLink | Comparaison européenne pour `finances_effectifs_fonction_publique` (indicateur envisagé au cadrage : « emploi public par habitant, OCDE ») |
| 5 | https://cae-eco.fr/static/pdf/Focus_124_Fipu_251016-final.pdf (erreur 404) — Focus CAE n° 124, octobre 2025 | Chiffrage du rendement d'un impôt de 2 % sur les patrimoines de plus de 100 M€ (un moteur de recherche cite « rendement mécanique d'environ 18,26 Md€ », non vérifié) | `cout_estime` (recette) et arguments de `finances_impot_hauts_patrimoines` |
| 6 | Note IPP n° 92, « Quels impôts les milliardaires paient-ils ? », juin 2023 (site ipp.eu) | Taux effectifs d'imposition au sommet (46 % → 26 %) dans le document original | Argument « pour » n° 1 de `finances_impot_hauts_patrimoines` (aujourd'hui cité via le rapport du Sénat n° 689) |
| 7 | Avis du Haut Conseil des finances publiques n° HCFP-2026-5 (25 septembre 2026, rendu public le 1er octobre 2026), site hcfp.fr | Appréciation de la trajectoire de retour sous 3 % en 2029 | `consensus_note` de `finances_deficit_3pct` (aujourd'hui l'avis n'est cité qu'à travers le rapport général AN) |
| 8 | Rapport de la Cour des comptes « La situation et les perspectives des finances publiques », juin 2026, sur ccomptes.fr | Version originale (lue ici sur la copie vie-publique.fr) ; date exacte de publication | Champ `url` et `date_publication` de `fin_ccomptes_spfp_2026` |
| 9 | https://strategie.gouv.fr/sites/strategie.gouv.fr/files/atoms/files/2023-incidences-economiques-rapport-pisani-5juin.pdf (le serveur renvoie une page HTML au lieu du PDF) | Besoins d'investissement public pour la transition et recommandation sur leur financement par la dette | Argument « contre » de valeur n° 3 de `finances_deficit_3pct`, qui pourrait devenir un argument chiffré |
| 10 | https://www.vie-publique.fr/loi/300444-budget-de-letat-2026-loi-de-finances-2026 (page vide pour les outils automatiques) | Synthèse officielle de la LF 2026 | Contexte général du thème |
| 11 | Évaluation de France Stratégie (comité d'évaluation de France Relance), rapport final 2024, volume II, fiche « impôts de production » : https://www.strategie.gouv.fr/sites/strategie.gouv.fr/files/atoms/files/fs-2024-rapport-france_relance_vol_ii_13_impots-production_0.pdf (non ouvert) | Coût annuel de la baisse des impôts de production de 2021 | Éventuel `cout_estime` de `finances_impots_production` (aujourd'hui `null`) |

## Ajouts de la consolidation (2026-12-17)

Les fichiers à télécharger pour les **positions** sont détaillés dans `docs/a_telecharger/positions_finances_*.md`
(un fichier par question). Les plus utiles, par ordre d'impact sur le score :

| # | Document | Ce qu'il faut y lire | Pour quel champ |
|---|---|---|---|
| 12 | Tribune de Marine Le Pen dans L'Opinion (1er octobre 2026) et texte ou vidéo de sa conférence du 6 octobre 2026 | Phrase exacte sur le déficit « sous 3 % » et année visée ; position sur un impôt minimum sur les grandes fortunes | `parti_rn` et `candidat_marine_le_pen` dans `finances_deficit_3pct` et `finances_impot_hauts_patrimoines` (aujourd'hui `a_verifier`) |
| 13 | Contre-budget 2027 des députés socialistes (16 septembre 2026), sur le site du PS ou du groupe | Année de retour sous 3 %, objectif de dépense | `parti_ps` dans `finances_deficit_3pct` et `finances_depense_publique` |
| 14 | Livrets suivants du programme de Raphaël Glucksmann (glucks2027.fr) | Finances publiques, impôt minimum sur les grands patrimoines, effectifs | `candidat_raphael_glucksmann` (4 questions sur 5 sans position vérifiée) |
| 15 | Programme 2022 d'Éric Zemmour (archive en images) et article de La Gazette des communes (403) | Impôts de production (30 Md€ ?), effectifs de la fonction publique | `candidat_eric_zemmour` dans `finances_impots_production` et `finances_effectifs_fp` |
