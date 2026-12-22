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
- Premier différent d’une échelle à l’autre : **37** / 200
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **26** / 200
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 27
- Corrélation des rangs (Spearman) : moyenne 0,964, minimum 0,844 (sur 200 profils)
  - uniforme : premier différent pour 11 / 50
  - tranche : premier différent pour 3 / 50
  - modere : premier différent pour 14 / 50
  - nuance : premier différent pour 9 / 50

Exemples (5 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| uniforme_008 | candidat_florian_philippot (75,0 %, ex æquo) | candidat_bruno_retailleau (77,3 %) | 0,960 |
| uniforme_010 | candidat_natacha_polony (87,5 %, ex æquo) | candidat_nathalie_arthaud (91,7 %) | 0,954 |
| uniforme_014 | candidat_antoine_mikolajczak (84,4 %) | candidat_natacha_polony (83,3 %) | 0,970 |
| uniforme_021 | candidat_nathalie_arthaud (75,0 %) | candidat_delphine_batho (70,0 %) | 0,972 |
| uniforme_022 | candidat_dominique_de_villepin (70,8 %) | candidat_juan_branco (68,8 %) | 0,946 |

### Profils miroirs (30)

- Profils avec un premier calculé : 29
- Premier différent d’une échelle à l’autre : **1** / 29
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **0** / 29
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 19
- Corrélation des rangs (Spearman) : moyenne 0,992, minimum 0,961 (sur 30 profils)
- Miroirs des candidats de cette liste (19) : l’entité copiée est première 17 fois en linéaire, 17 fois en camp (départage technique en cas d’ex æquo).

Exemples (1 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| miroir_parti_ps | candidat_fabien_roussel (83,3 %) | candidat_jean_luc_melenchon (83,3 %, ex æquo) | 0,963 |

## Partis (11)

### Profils joueurs types (200)

- Profils avec un premier calculé : 200
- Premier différent d’une échelle à l’autre : **53** / 200
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **48** / 200
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 7
- Corrélation des rangs (Spearman) : moyenne 0,940, minimum 0,664 (sur 200 profils)
  - uniforme : premier différent pour 9 / 50
  - tranche : premier différent pour 8 / 50
  - modere : premier différent pour 24 / 50
  - nuance : premier différent pour 12 / 50

Exemples (5 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| uniforme_001 | parti_place_publique (75,0 %) | parti_renaissance (68,4 %) | 0,973 |
| uniforme_002 | parti_place_publique (69,4 %) | parti_modem (67,6 %) | 0,982 |
| uniforme_003 | parti_place_publique (68,2 %) | parti_lr (68,1 %) | 0,845 |
| uniforme_005 | parti_modem (61,9 %, ex æquo) | parti_udr (65,1 %) | 0,882 |
| uniforme_008 | parti_place_publique (75,0 %) | parti_lr (69,9 %) | 0,955 |

### Profils miroirs (30)

- Profils avec un premier calculé : 29
- Premier différent d’une échelle à l’autre : **1** / 29
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **1** / 29
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 7
- Corrélation des rangs (Spearman) : moyenne 0,987, minimum 0,918 (sur 30 profils)
- Miroirs des partis de cette liste (11) : l’entité copiée est première 10 fois en linéaire, 10 fois en camp (départage technique en cas d’ex æquo).

Exemples (1 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| miroir_candidat_dominique_de_villepin | parti_place_publique (81,3 %) | parti_lr (78,6 %) | 0,955 |
