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
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **36** / 200
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 9
- Corrélation des rangs (Spearman) : moyenne 0,965, minimum 0,886 (sur 200 profils)
  - uniforme : premier différent pour 9 / 50
  - tranche : premier différent pour 8 / 50
  - modere : premier différent pour 13 / 50
  - nuance : premier différent pour 13 / 50

Exemples (5 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| uniforme_012 | candidat_raphael_glucksmann (78,6 %) | candidat_delphine_batho (77,8 %) | 0,979 |
| uniforme_015 | candidat_antoine_mikolajczak (84,6 %) | candidat_juan_branco (86,4 %) | 0,965 |
| uniforme_016 | candidat_florian_philippot (81,3 %) | candidat_anasse_kazib (80,0 %) | 0,972 |
| uniforme_020 | candidat_nathalie_arthaud (81,3 %) | candidat_david_lisnard (75,4 %) | 0,989 |
| uniforme_024 | candidat_david_lisnard (76,1 %) | candidat_antoine_mikolajczak (77,1 %) | 0,989 |

### Profils miroirs (35)

- Profils avec un premier calculé : 34
- Premier différent d’une échelle à l’autre : **2** / 34
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **0** / 34
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 17
- Corrélation des rangs (Spearman) : moyenne 0,985, minimum 0,961 (sur 35 profils)
- Miroirs des candidats de cette liste (19) : l’entité copiée est première 18 fois en linéaire, 18 fois en camp (départage technique en cas d’ex æquo).

Exemples (2 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| miroir_parti_ps | candidat_fabien_roussel (87,5 %, ex æquo) | candidat_raphael_glucksmann (89,6 %) | 0,988 |
| miroir_parti_modem | candidat_edouard_philippe (82,1 %) | candidat_gabriel_attal (83,3 %, ex æquo) | 0,991 |

## Partis (16)

### Profils joueurs types (200)

- Profils avec un premier calculé : 200
- Premier différent d’une échelle à l’autre : **37** / 200
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **30** / 200
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 13
- Corrélation des rangs (Spearman) : moyenne 0,954, minimum 0,785 (sur 200 profils)
  - uniforme : premier différent pour 6 / 50
  - tranche : premier différent pour 10 / 50
  - modere : premier différent pour 12 / 50
  - nuance : premier différent pour 9 / 50

Exemples (5 premier(s) cas) :

| Profil | Premier (linéaire) | Premier (camp) | Spearman |
|---|---|---|---|
| uniforme_001 | parti_equinoxe (72,2 %) | parti_renaissance (68,4 %) | 0,941 |
| uniforme_023 | parti_generation_ecologie (84,4 %) | parti_place_publique (79,8 %) | 0,856 |
| uniforme_025 | parti_modem (75,0 %, ex æquo) | parti_lutte_ouvriere (83,3 %) | 0,971 |
| uniforme_026 | parti_ps (65,0 %) | parti_ecologistes (59,3 %) | 0,935 |
| uniforme_030 | parti_equinoxe (83,3 %) | parti_generation_ecologie (83,3 %) | 0,976 |

### Profils miroirs (35)

- Profils avec un premier calculé : 34
- Premier différent d’une échelle à l’autre : **0** / 34
- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : **0** / 34
- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : 16
- Corrélation des rangs (Spearman) : moyenne 0,984, minimum 0,929 (sur 35 profils)
- Miroirs des partis de cette liste (16) : l’entité copiée est première 16 fois en linéaire, 16 fois en camp (départage technique en cas d’ex æquo).
