# Contribuer à Boussole 2027

Merci de relire, corriger et enrichir. Le projet ne vaut que par la fiabilité de ses sources : toute contribution
doit donc être vérifiable.

## Signaler une erreur

Ouvre un signalement dans le dépôt du projet (https://github.com/amaulap/boussole-2027, à renseigner une fois le dépôt publié) en indiquant :

- **Où** : la question (identifiant du fichier dans `content/questions/`) et l'élément concerné (chiffre, position
  d'un candidat ou d'un parti, argument, formulation de la question).
- **Ce qui est faux ou orienté**, et ce que tu proposes à la place.
- **La preuve** :
  - un **chiffre** : lien vers la source officielle, valeur, unité, période, organisme ;
  - une **position** : lien vers la source primaire (programme officiel, déclaration publique datée, vote au
    Parlement), date, et l'extrait exact qui la prouve ;
  - une **formulation** : le terme jugé connoté et pourquoi un partisan de chaque camp ne pourrait pas l'accepter.

Un signalement sans source ne peut pas être traité comme une correction : il peut au mieux faire passer une position
au statut « à vérifier ».

## Ajouter ou modifier une question ou une position

- Format des fichiers, champs obligatoires et validation : [content/README.md](content/README.md).
- Règles de codage sur l'échelle -2 à +2 (promesse, vote, position du parti) : [docs/GUIDE_CODAGE.md](docs/GUIDE_CODAGE.md).
- Choix des thèmes et critères de sélection des questions : [docs/CADRAGE.md](docs/CADRAGE.md).

## Règles non négociables

1. **Zéro invention** : aucun chiffre sans source complète ; aucune position sans source primaire. Source
   introuvable : statut « a_verifier » ou « non_positionne », jamais une supposition.
2. **Neutralité** : même gabarit pour tous, au moins deux arguments pour et deux contre par question, dans leur
   version la plus forte et de longueur comparable, formulation acceptable pour chaque camp.
3. **Distinguer** faits, projections (avec hypothèses) et valeurs.
4. **Aucune donnée personnelle** collectée, aucun traqueur, aucun analytics, aucune ressource externe chargée à
   l'exécution.
5. **Pas de couleurs de partis, de photos ni de logos** pendant la phase à l'aveugle.

## Relecture

Toute modification de contenu (chiffre, position, argument, formulation) est relue par **une personne qui ne l'a pas
rédigée**, qui rouvre la source et vérifie qu'elle dit bien ce qui est écrit. Mentionne dans la demande de fusion les
sources contrôlées.

## Checklist avant une demande de fusion (PR)

- [ ] chaque nouveau chiffre et chaque nouvelle position a une source (lien, date, extrait) ;
- [ ] `npm run validate-content:strict` : 0 erreur ;
- [ ] `npm test` : vert ;
- [ ] `npm run build` : vert ;
- [ ] `npm run lint` : vert ;
- [ ] une personne autre que l'auteur a relu le contenu modifié.

## Licences

En contribuant, tu acceptes que le code soit publié sous [MIT](LICENSE) et le contenu sous [CC BY-SA 4.0](content/LICENSE).
