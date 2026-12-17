# Guide de codage des positions

Ce guide fixe **comment traduire une source en position -2 … +2**, pour que tous les rédacteurs codent de la même façon
et que la vérification (phase 4) puisse refaire le même raisonnement. Il complète `content/README.md`.

## 1. Ce qui compte comme source d'une position

Par ordre de préférence :

1. **Programme officiel** du candidat (ou du parti) pour 2027, publié sur son site.
2. **Vote réel** au Parlement : scrutin public de l'Assemblée nationale, du Sénat ou du Parlement européen
   (page officielle du scrutin, avec le vote du groupe ou des élus). Origine `vote`. Un vote est un fait passé,
   distinct d'une promesse.
3. **Déclaration publique datée** du candidat ou d'un responsable habilité du parti (président, porte-parole
   officiel) : discours, interview, communiqué, proposition de loi déposée. Origine `declaration`.
   L'article de presse peut servir à dater et localiser la déclaration, mais doit citer explicitement la personne.
4. Programme d'une élection précédente (législatives 2024, européennes 2024, présidentielle 2022) : **utilisable
   comme `declaration` datée**, en indiquant l'élection dans la note de la source. Il ne vaut pas programme 2027.

Ne sont **pas** des sources de position : un sondage, une analyse de journaliste, un comparateur tiers, une
fiche Wikipédia, une déclaration d'un élu isolé qui n'engage pas son parti, une rumeur.

## 2. Échelle

La valeur porte sur **la mesure telle que formulée dans l'intitulé de la question**, pas sur le thème en général.

| Valeur | Signification | Indice typique dans la source |
|---|---|---|
| **+2** | Fortement pour | La mesure (ou une mesure plus forte) est une proposition explicite et mise en avant ; vote pour, groupe unanime |
| **+1** | Plutôt pour | Soutien explicite mais conditionnel, partiel, ou à un rythme plus modéré ; vote pour avec divisions notables |
| **0** | Position explicite intermédiaire | Statu quo revendiqué, « ni l'un ni l'autre », abstention **revendiquée et motivée** du groupe |
| **-1** | Plutôt contre | Opposition explicite mais nuancée, ou soutien à une alternative qui exclut la mesure |
| **-2** | Fortement contre | Opposition explicite et mise en avant (ou proposition inverse) ; vote contre, groupe unanime |
| `null` | Non positionné | Rien trouvé, ou source ambiguë → statut `non_positionne` (ou `a_verifier` si une piste existe) |

Règles :
- **Le 0 n'est jamais un défaut.** Le silence, le flou ou une source introuvable donnent `null`, pas 0.
- **En cas de doute entre deux valeurs, choisir la plus modérée** (+1 plutôt que +2) et l'expliquer dans la note.
- **Votes** : la position est celle de la majorité du groupe. Si le groupe est divisé à plus d'un tiers, ±1 au
  lieu de ±2 ; si personne n'a voté ou si le scrutin ne porte pas exactement sur la mesure, ne pas l'utiliser.
  Le vote porte la date du scrutin.
- **Une mesure plus forte compte comme « pour »** (ex. pour une question « augmenter », un programme qui propose
  une forte augmentation = +2). Une mesure de sens contraire compte comme « contre ».
- **Positions qui ont changé** : retenir la plus récente et dater ; mentionner l'ancienne dans la note si utile.

## 3. Statuts

- `verifie` : la position figure **explicitement** dans la source citée, que le rédacteur a lue pendant cette
  session. Valeur, date, origine et proposition anonymisée obligatoires.
- `a_verifier` : une piste existe (source trouvée mais inaccessible, formulation ambiguë, date incertaine).
  Exclue du score. Préciser dans `note`/sources ce qui manque.
- `non_positionne` : rien trouvé après recherche raisonnable. `valeur: null`.

## 4. Candidat et parti

- Le score compare des **entités** : partis et candidats.
- Un candidat sans programme peut recevoir la position de son parti avec `via_parti: true`, à condition que la
  position du parti soit `verifie` ; le texte de la proposition anonymisée est **identique** à celui du parti.

## 5. Proposition anonymisée

- Décrit **ce que propose** l'entité, en une phrase neutre, sans nom, sigle, slogan, ni formule signature
  identifiable (ex. un nom de dispositif propre à un parti).
- Même registre de langue et longueur comparable pour toutes les entités d'une question.
- Si deux entités proposent la même chose, le même texte peut être utilisé (l'app les fusionne à l'aveugle).

## 6. Citation courte

15 mots maximum, **recopiés mot pour mot** de la source, entre guillemets dans l'app. Facultative. Jamais
reformulée.
