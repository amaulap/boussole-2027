# Comparaison des échelles d’accord : linéaire (utilisée) / camp (à l’étude)

> Fichier généré par `npm run compare-echelles` (scripts/compare-echelles.ts) : ne pas modifier à la main.
> Profils de joueurs **simulés** (graine fixe) : ce ne sont pas des données sur de vrais joueurs.

- Échelle **linéaire** (app, cahier §5) : accord = 1 − |pj − pc| / 4.
- Échelle **camp** (à l’étude) : -2, -1, 0, +1, +2 valent -3, -2, 0, +2, +3 ; accord = 1 − |vj − vc| / 6.
- Contenu : 16 question(s), dont 16 avec au moins une position vérifiée.
- Profils : 50 joueurs par type (uniforme, tranche, modere, nuance), graine 2027, 10 % de « je ne sais pas », importance 1 à 3 ; plus un profil miroir par candidat ou parti.
- Positions vérifiées seulement, poids de thèmes égaux ; candidats et partis classés séparément (comme dans l’app).

## Candidats (19)

### Profils joueurs types (200)

- Profils avec un premier calculé : 200
- Premier différent d’une échelle à l’autre : **43** / 200
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **32** / 200
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 29
- Corrélation des rangs (Spearman) : moyenne 0,968, minimum 0,830 (sur 200 profils)
  - uniforme : premier différent pour 11 / 50
  - tranche : premier différent pour 4 / 50
  - modere : premier différent pour 17 / 50
  - nuance : premier différent pour 11 / 50

Exemples (5 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| uniforme_009 | candidat_nathalie_arthaud (80,0 %) | candidat_anasse_kazib (83,3 %) | 0,958 |
| uniforme_010 | candidat_natacha_polony (87,5 %, ex æquo) | candidat_nathalie_arthaud (91,7 %) | 0,975 |
| uniforme_011 | candidat_anasse_kazib (87,5 %) | candidat_delphine_batho (88,9 %) | 0,996 |
| uniforme_014 | candidat_antoine_mikolajczak (84,4 %) | candidat_natacha_polony (83,3 %) | 0,967 |
| uniforme_021 | candidat_nathalie_arthaud (75,0 %) | candidat_delphine_batho (70,0 %) | 0,974 |

### Profils miroirs (30)

- Profils avec un premier calculé : 29
- Premier différent d’une échelle à l’autre : **2** / 29
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **0** / 29
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 22
- Corrélation des rangs (Spearman) : moyenne 0,991, minimum 0,970 (sur 30 profils)
- Miroirs des candidats de cette liste (19) : l’entité copiée est première 16 fois en linéaire, 16 fois en camp (départage technique en cas d’ex æquo).

Exemples (2 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| miroir_parti_ps | candidat_fabien_roussel (83,3 %) | candidat_raphael_glucksmann (83,3 %, ex æquo) | 0,975 |
| miroir_parti_modem | candidat_edouard_philippe (82,1 %) | candidat_gabriel_attal (83,3 %, ex æquo) | 0,986 |

## Partis (11)

### Profils joueurs types (200)

- Profils avec un premier calculé : 200
- Premier différent d’une échelle à l’autre : **54** / 200
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **49** / 200
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 7
- Corrélation des rangs (Spearman) : moyenne 0,940, minimum 0,600 (sur 200 profils)
  - uniforme : premier différent pour 7 / 50
  - tranche : premier différent pour 10 / 50
  - modere : premier différent pour 22 / 50
  - nuance : premier différent pour 15 / 50

Exemples (5 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| uniforme_001 | parti_place_publique (75,0 %) | parti_renaissance (68,4 %) | 0,982 |
| uniforme_002 | parti_place_publique (69,4 %) | parti_modem (67,9 %) | 0,991 |
| uniforme_003 | parti_place_publique (68,2 %) | parti_lr (68,7 %) | 0,909 |
| uniforme_021 | parti_pcf (66,7 %) | parti_ps (59,4 %) | 0,955 |
| uniforme_022 | parti_place_publique (65,0 %) | parti_lr (63,8 %) | 0,891 |

### Profils miroirs (30)

- Profils avec un premier calculé : 29
- Premier différent d’une échelle à l’autre : **1** / 29
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **1** / 29
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 6
- Corrélation des rangs (Spearman) : moyenne 0,973, minimum 0,718 (sur 30 profils)
- Miroirs des partis de cette liste (11) : l’entité copiée est première 10 fois en linéaire, 10 fois en camp (départage technique en cas d’ex æquo).

Exemples (1 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| miroir_candidat_dominique_de_villepin | parti_place_publique (81,3 %) | parti_pcf (77,8 %) | 0,718 |
