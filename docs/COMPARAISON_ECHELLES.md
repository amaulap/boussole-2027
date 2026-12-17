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
- Premier différent d’une échelle à l’autre : **52** / 200
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **25** / 200
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 66
- Corrélation des rangs (Spearman) : moyenne 0,964, minimum 0,835 (sur 200 profils)
  - uniforme : premier différent pour 19 / 50
  - tranche : premier différent pour 2 / 50
  - modere : premier différent pour 18 / 50
  - nuance : premier différent pour 13 / 50

Exemples (5 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| uniforme_001 | candidat_dominique_de_villepin (78,1 %) | candidat_anasse_kazib (83,3 %) | 0,954 |
| uniforme_002 | candidat_raphael_glucksmann (75,0 %, ex æquo) | candidat_nathalie_arthaud (83,3 %) | 0,963 |
| uniforme_004 | candidat_antoine_mikolajczak (75,0 %, ex æquo) | candidat_anasse_kazib (83,3 %) | 0,918 |
| uniforme_014 | candidat_antoine_mikolajczak (84,4 %) | candidat_natacha_polony (83,3 %) | 0,856 |
| uniforme_016 | candidat_eric_zemmour (81,3 %) | candidat_delphine_batho (83,3 %) | 0,988 |

### Profils miroirs (29)

- Profils avec un premier calculé : 28
- Premier différent d’une échelle à l’autre : **0** / 28
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **0** / 28
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 17
- Corrélation des rangs (Spearman) : moyenne 0,996, minimum 0,979 (sur 29 profils)
- Miroirs des candidats de cette liste (19) : l’entité copiée est première 17 fois en linéaire, 17 fois en camp (départage technique en cas d’ex æquo).

## Partis (10)

### Profils joueurs types (200)

- Profils avec un premier calculé : 200
- Premier différent d’une échelle à l’autre : **33** / 200
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **30** / 200
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 4
- Corrélation des rangs (Spearman) : moyenne 0,941, minimum 0,721 (sur 200 profils)
  - uniforme : premier différent pour 8 / 50
  - tranche : premier différent pour 4 / 50
  - modere : premier différent pour 11 / 50
  - nuance : premier différent pour 10 / 50

Exemples (5 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| uniforme_003 | parti_pcf (65,4 %) | parti_rn (66,7 %) | 0,867 |
| uniforme_009 | parti_renaissance (61,8 %) | parti_lr (61,7 %) | 0,915 |
| uniforme_016 | parti_pcf (69,4 %) | parti_ps (69,6 %) | 0,988 |
| uniforme_021 | parti_pcf (64,6 %) | parti_ecologistes (60,6 %) | 0,964 |
| uniforme_027 | parti_renaissance (65,9 %) | parti_lr (64,1 %) | 0,939 |

### Profils miroirs (29)

- Profils avec un premier calculé : 28
- Premier différent d’une échelle à l’autre : **1** / 28
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **0** / 28
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 9
- Corrélation des rangs (Spearman) : moyenne 0,990, minimum 0,927 (sur 29 profils)
- Miroirs des partis de cette liste (10) : l’entité copiée est première 9 fois en linéaire, 9 fois en camp (départage technique en cas d’ex æquo).

Exemples (1 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| miroir_candidat_dominique_de_villepin | parti_renaissance (75,0 %, ex æquo) | parti_rn (76,2 %) | 0,964 |
