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
   officiel, orateur désigné du groupe parlementaire avec contexte cité — voir §4) : discours, interview,
   communiqué, proposition de loi déposée. Origine `declaration`.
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
  *Précisions de la vérification (phase 4)* : un vote sur un texte ou un article qui porte directement sur la
  mesure vaut ±2 dans les deux sens ; voter **pour** un amendement qui impose l'inverse de la mesure vaut -2, mais
  voter **contre** un tel amendement (simple rejet) ne vaut que +1. Un vote d'un groupe pluripartite (GDR,
  Écologiste et Social…) n'est attribué à un parti que si les votants en sont membres (§4), et un vote où
  seulement 1 ou 2 membres du groupe ont voté est trop peu représentatif : `a_verifier`.
  Le texte de l'amendement, le rapport ou le compte rendu cités avec un scrutin sont des sources complémentaires
  (objet du vote) : seule la page du scrutin prouve le vote.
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
- **Parti d'un candidat = son `parti_id`** dans `content/candidats.json`, c'est-à-dire le parti dont il est membre
  ou dirigeant, **jamais un parti qui le soutient sans être le sien** (décision du 2026-12-22 ; ex. Raphaël
  Glucksmann → Place publique, pas le PS, même si le PS soutient sa candidature).
- **Reprise automatique (`via_parti`)** : un candidat sans promesse vérifiée sur une question (promesse
  `non_positionne` ou absente) reçoit la promesse **vérifiée** de son parti, avec `via_parti: true`. On ne l'écrit
  pas à la main : `npm run appliquer-via-parti` crée les copies (même valeur, statut, origine, date, `source_ids`
  et proposition anonymisée **identique** ; pas de `citation_courte`), les met à jour quand la position du parti
  change, et les retire (retour à `non_positionne`) quand le parti n'a plus de promesse vérifiée. Le script est
  idempotent : le relancer après toute modification d'une position de parti.
  - Une piste `a_verifier` **propre au candidat** n'est pas écrasée (le script la signale) : la chercher d'abord.
  - Les votes ne sont jamais copiés (un vote est un fait individuel ou de groupe).
  - Un candidat dont le parti n'est pas au registre (pas de `parti_id`) ne reçoit aucune copie.
- **Programme du dirigeant = programme du parti** (décision du 2026-12-22) : le programme 2027 publié par le
  dirigeant d'un parti (président, co-président) qui en est le candidat vaut position du parti. Coder la position du
  parti avec la même valeur et le même texte que celle du candidat, et l'indiquer dans la note de la source.
- **Orateur de groupe = déclaration du parti** (décision du 2026-12-22) : l'intervention de l'orateur désigné d'un
  groupe parlementaire (en commission, ou en séance quand il parle explicitement au nom du groupe) vaut déclaration
  du parti qui structure ce groupe, **à condition que le contexte soit cité** dans le titre ou la note de la
  source : qui parle, pour quel groupe, quelle instance (commission, séance), quelle date, quel texte examiné.
  Si le groupe est pluripartite (GDR, Écologiste et Social…), vérifier que l'orateur appartient bien au parti codé ;
  sinon, la position reste `a_verifier`. Un député seulement « apparenté » à un groupe n'engage pas le parti qui le
  structure, et l'orateur d'un groupe n'engage pas un parti dont les élus n'y sont qu'apparentés.

## 5. Proposition anonymisée

- Décrit **ce que propose** l'entité, en une phrase neutre, sans nom, sigle, slogan, ni formule signature
  identifiable (ex. un nom de dispositif propre à un parti).
- Même registre de langue et longueur comparable pour toutes les entités d'une question.
- Si deux entités proposent la même chose, le même texte peut être utilisé (l'app les fusionne à l'aveugle).

## 6. Citation courte

15 mots maximum, **recopiés mot pour mot** de la source, entre guillemets dans l'app. Facultative. Jamais
reformulée.

## 7. Décision du 2026-12-22 : mesure de sens contraire

Proposer l'inverse de la mesure compte comme « contre », même si la mesure n'est pas nommée. Exemple validé par
l'utilisateur : réclamer une baisse des taxes sur les carburants et combustibles = **-1** sur « reprendre la hausse
de la taxe carbone » (la composante carbone fait partie de ces taxes). On code -1, pas -2, sauf opposition explicite
à la taxe carbone elle-même.

Application lors de la vérification (phase 4) : la même règle vaut pour les autres questions (ex. « peines de
prison courtes dès la première infraction » = -1 sur « privilégier les peines alternatives » ; « supprimer
l'impôt sur la fortune existant » = -1 sur « instaurer un impôt minimum »). Une **proposition inverse explicite et
chiffrée** sur l'objet même de la question (ex. recrutements massifs de fonctionnaires face à « réduire les
effectifs ») reste -2 (§2). Un engagement général (« aucun impôt n'augmente ») n'est retenu que s'il exclut
littéralement la mesure, et la proposition anonymisée doit le dire.
