# Boussole 2027 — Cahier des charges

## 0. Mission

Construire une application web (jouable sur mobile, hors ligne) qui aide un électeur français à se faire un avis **éclairé, sourcé et personnel** avant les élections de 2027.

Le joueur parcourt des « quêtes » thématiques. Pour chaque question de société, il consulte des données officielles, lit les meilleurs arguments de chaque camp, se positionne **à l'aveugle** (sans savoir quel candidat défend quoi), puis découvre à la fin avec qui il est d'accord, pourquoi, et à quel point ce résultat dépend du poids qu'il donne à chaque thème.

L'app ne dit jamais pour qui voter. Elle rend visibles les faits, les arbitrages et les préférences du joueur.

---

## 1. Principes non négociables

### 1.1 Zéro invention
- **Aucun chiffre sans source.** Chaque donnée porte : valeur, unité, période, organisme, URL, date de consultation.
- **Aucune position de candidat ou de parti sans source primaire** : programme officiel, déclaration publique datée, vote au Parlement (Assemblée nationale, Sénat, Parlement européen). Lien obligatoire.
- Si une source est introuvable : statut `"a_verifier"` ou `"non_positionne"`. **Ne jamais combler un trou avec une supposition.**
- Distinguer explicitement dans le contenu :
  - `fait` (mesuré, sourcé),
  - `projection` (prévision d'un organisme, avec ses hypothèses),
  - `valeur` (choix moral ou politique, sans bonne réponse).

### 1.2 Neutralité structurelle
- Même gabarit pour tous les candidats et tous les camps.
- Pour chaque question : au moins 2 arguments « pour » et 2 « contre », chacun dans sa **version la plus forte** (steelman), de longueur comparable.
- Formulation des questions relue pour supprimer les termes connotés. Une règle : un partisan de chaque camp doit pouvoir accepter la formulation de la question.
- Pas de couleurs de partis, pas de photos, pas de logos pendant la phase à l'aveugle.
- L'ordre d'affichage des arguments et des propositions est **aléatoire**.

### 1.3 Respect du joueur
- Aucune donnée personnelle envoyée nulle part. Pas de compte, pas de traqueur, pas d'analytics. Tout est stocké en local (localStorage / IndexedDB) avec un bouton « tout effacer ».
- Méthode de calcul du score entièrement visible dans l'app.
- Une page « Limites » explique ce que l'app ne mesure pas : personnalité, crédibilité, capacité à gouverner, majorité parlementaire, etc.

---

## 2. Stack technique

- **Vite + React + TypeScript**, application statique, **PWA** installable et utilisable hors ligne.
- Graphiques : Recharts (ou équivalent léger).
- **Contenu séparé du code** : tout le contenu vit dans `/content/` en JSON (ou YAML), validé par des schémas **zod**. Le build échoue si un contenu est invalide ou si une source manque.
- Tests : Vitest pour le moteur de score et la validation du contenu.
- Licence open source (MIT pour le code, CC BY-SA pour le contenu), `README` + `CONTRIBUTING.md` pour que d'autres puissent corriger ou enrichir.
- Déployable gratuitement (GitHub Pages / Netlify / Vercel).

---

## 3. Modèle de données

```
/content
  themes.json          -> grands thèmes (id, titre, description, icône)
  candidats.json       -> candidats ET partis (id, nom, parti, statut_declaration, date_maj)
  sources.json         -> registre unique de toutes les sources (id, organisme, titre, url, date_consultation, type)
  /indicateurs/*.json  -> séries de données chiffrées
  /questions/*.json    -> une question par fichier
```

### Indicateur
```ts
{
  id: "prison_cout_journalier_detenu",
  titre: "Coût journalier moyen d'un détenu",
  unite: "€/jour",
  serie: [{ periode: "2023", valeur: 0 }],   // valeurs réelles, jamais inventées
  source_ids: ["min_justice_chiffres_cles_2024"],
  nature: "fait",              // fait | projection
  note_methodo: "Ce que la mesure inclut / exclut",
  comparaisons_ue: [{ pays: "DE", valeur: 0, periode: "", source_id: "" }]  // optionnel
}
```

### Question
```ts
{
  id: "justice_places_prison",
  theme_id: "justice",
  intitule: "Faut-il augmenter fortement le nombre de places de prison ?",
  contexte: "Résumé neutre en 5 lignes max",
  indicateurs: ["prison_taux_occupation", "prison_cout_journalier_detenu", "prison_nb_places"],
  question_estimation: {      // mini-jeu : deviner avant de voir
    indicateur_id: "prison_cout_journalier_detenu",
    enonce: "Selon toi, combien coûte un détenu par jour ?"
  },
  arguments_pour:  [{ texte, nature: "fait|projection|valeur", source_ids: [] }],
  arguments_contre: [{ texte, nature, source_ids: [] }],
  consensus_experts: "fort | partiel | divisé | non_applicable",
  consensus_note: "Qui sont ces experts, sur quoi ils s'accordent, source",
  cout_estime: { min, max, unite, source_ids } | null,
  arbitrage_avec: ["finances_deficit"],   // questions en tension
  positions: [
    {
      candidat_id: "xxx",
      valeur: -2 | -1 | 0 | 1 | 2 | null,   // null = non positionné
      proposition_anonymisee: "Formulation neutre de la proposition, sans nom",
      citation_courte: "≤ 15 mots, si utile",
      source_ids: [],
      date: "AAAA-MM-JJ",
      statut: "verifie | a_verifier | non_positionne"
    }
  ]
}
```

Échelle de position : -2 (fortement contre) … +2 (fortement pour).

---

## 4. Mécanique de jeu

### 4.1 Parcours
1. **Accueil** : explication, promesse de neutralité, lien vers la méthode et les limites.
2. **Carte des quêtes** : un thème = une quête, avec une progression visible.
3. **Pour chaque question** :
   1. Mini-jeu d'estimation (le joueur devine un chiffre, puis voit le vrai avec sa source).
   2. Tableau de bord des indicateurs (graphiques d'évolution, comparaisons européennes).
   3. Arguments pour / contre en ordre aléatoire, chacun étiqueté fait / projection / valeur avec ses sources dépliables.
   4. Propositions anonymisées (« Proposition A, B, C… ») tirées des positions des candidats.
   5. Le joueur indique sa position (-2 à +2) **et** l'importance qu'il donne à la question (0 à 3). Il peut aussi choisir « je ne sais pas » (question exclue du score).
4. **Révélation finale** : levée de l'anonymat.

### 4.2 Mécaniques bonus
- **Avocat du diable** : après chaque réponse, afficher le meilleur argument contraire.
- **Détecteur de cohérence** : si deux réponses sont en tension (champ `arbitrage_avec`), l'app le signale et propose d'ajuster.
- **Enveloppe budgétaire** : les mesures soutenues avec un `cout_estime` s'additionnent dans un compteur « impact sur le déficit », comparé aux ordres de grandeur du budget de l'État.
- **Journal de bord** : historique des changements d'avis et de ce qui les a provoqués.
- **Badges** légers (thème terminé, toutes les sources consultées…), sans jamais récompenser une opinion plutôt qu'une autre.

---

## 5. Moteur de score

Pour chaque question `q` répondue (hors « je ne sais pas ») et chaque candidat `c` positionné :

```
accord(q, c) = 1 - |position_joueur - position_c| / 4      // entre 0 et 1
poids(q)     = importance_joueur(q) × poids_theme(theme(q))
score(c)     = Σ accord × poids / Σ poids                     // sur les questions où c est positionné
couverture(c)= nb questions où c est positionné / nb questions répondues
```

- Toujours afficher la **couverture** à côté du score (un candidat sans position sur la moitié des sujets n'est pas comparable à un autre).
- Détail par thème et par question : « tu es d'accord avec X sur 8 questions sur 11, notamment… ».

### 5.1 Curseurs de poids et test de bascule
- Un curseur par thème (0 à 100 %), le classement se recalcule en direct.
- **Analyse de sensibilité** : pour chaque thème, calculer le seuil de poids à partir duquel le premier du classement change, et l'afficher en clair : « Si l'énergie compte pour plus de 35 %, X passe devant Y. »
- Bouton « remettre les poids à égalité ».

Le moteur est couvert par des tests unitaires (cas limites : aucun candidat positionné, toutes importances à 0, égalités).

---

## 6. Thèmes et sources de référence

| Thème | Exemples de questions | Sources principales |
|---|---|---|
| Finances publiques | Déficit, dette, impôts, dépenses par mission | Loi de finances (PLF/PLFSS), Cour des comptes, INSEE, Fipeco, budget.gouv.fr, data.economie.gouv.fr |
| Énergie & climat | Nucléaire, renouvelables, prix de l'électricité, émissions | RTE (bilans, éCO2mix), SDES, Haut Conseil pour le climat, CITEPA, CRE |
| Économie & commerce | Import/export, industrie, emploi | Douanes (commerce extérieur), INSEE, Banque de France, Eurostat |
| Santé | Lits d'hôpital, déserts médicaux, dépenses de santé | DREES (SAE), Assurance maladie, OCDE Santé |
| Justice & sécurité | Places de prison, coût des détenus, délais de jugement | Ministère de la Justice (statistiques pénitentiaires, chiffres clés), SSMSI, Contrôleur général des lieux de privation de liberté |
| Immigration | Flux, titres de séjour, asile, intégration | DGEF / ministère de l'Intérieur, OFPRA, INSEE, OCDE |
| Retraites & protection sociale | Âge de départ, financement | Conseil d'orientation des retraites (COR), DREES, CNAV |
| Éducation | Résultats, effectifs, salaires des enseignants | DEPP, PISA (OCDE) |
| Europe & international | Budget UE, défense | Commission européenne, Eurostat, ministère des Armées |
| Logement | Construction, prix, logement social | SDES, INSEE, Fondation pour le logement des défavorisés |

Partout où c'est possible : comparaison avec 3 à 5 pays européens via Eurostat / OCDE.

---

## 7. Candidats et partis

- Les candidatures ne sont pas toutes déclarées. **Rechercher sur le web** l'état actuel des candidatures (déclarées / pressenties), et noter la date de la recherche.
- Modéliser **candidats et partis** : si un candidat n'a pas encore de programme, on peut utiliser les positions de son parti, **étiquetées comme telles**.
- Couvrir l'ensemble du spectre des partis représentés au Parlement, avec le même niveau d'effort pour chacun.
- Utiliser les **votes réels** (Assemblée nationale, Sénat, Parlement européen) comme source de positions passées, distinctes des promesses.
- Prévoir une date de mise à jour visible par fiche et un script `npm run check-sources` qui liste les positions de plus de 60 jours ou en statut `a_verifier`.

---

## 8. Déroulé du travail (workflow)

Travaille par phases. **Montre-moi le résultat de chaque phase avant de passer à la suivante.**

1. **Cadrage** : propose la liste finale des thèmes et 4 à 6 questions par thème. Je valide.
2. **Squelette** : projet Vite/React/TS, schémas zod, validation du contenu, moteur de score avec tests, écrans principaux avec des données factices clairement marquées `FACTICE`.
3. **Prototype jouable sur 3 thèmes** (recommandés : finances publiques, énergie, justice) :
   - récupérer les vrais indicateurs (recherche web et téléchargement des sources officielles ; si un site est inaccessible, me donner la liste des fichiers à télécharger moi-même) ;
   - rédiger questions, contexte et arguments ;
   - rechercher les positions des candidats et partis.
   Tu peux lancer **un sous-agent par thème** en parallèle, chacun avec ce cahier des charges complet.
4. **Vérification indépendante** : un sous-agent qui n'a pas rédigé le contenu relit chaque fiche et contrôle :
   - que chaque chiffre correspond à la source citée ;
   - que chaque position de candidat est bien dans la source citée ;
   - l'équilibre des arguments (nombre, longueur, force) ;
   - la neutralité des formulations.
   Il produit un rapport `VERIFICATION.md` ; corrige ou marque `a_verifier` tout ce qui ne passe pas.
5. **Finitions** : PWA hors ligne, page méthode, page limites, README, CONTRIBUTING, déploiement.
6. **Extension** aux autres thèmes, même processus.

À la fin de chaque phase : un court résumé de ce qui est fait, de ce qui reste et des points douteux.

---

## 9. Hors périmètre du prototype (pistes V2+)

- Partage et comparaison de profils entre amis (sans réponses détaillées).
- Adaptation aux élections législatives.
- **Simulateur de politiques publiques / jumeau numérique de la France** : brancher des modèles ouverts existants (par ex. OpenFisca pour la fiscalité et les prestations) pour voir l'effet chiffré d'une mesure. Toujours afficher les hypothèses du modèle, ses incertitudes et le fait que des modèles différents donnent des résultats différents.

---

## 10. Critères de réussite du prototype

- [ ] 3 thèmes jouables de bout en bout sur mobile.
- [ ] 100 % des chiffres et des positions ont une source cliquable, ou un statut explicite.
- [ ] Rapport de vérification indépendant produit.
- [ ] Score, couverture, curseurs de poids et test de bascule fonctionnels et testés.
- [ ] Fonctionne hors ligne, aucune donnée ne quitte l'appareil.
