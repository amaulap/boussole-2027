import { href } from '../router'
import './pages.css'

export default function Limites() {
  return (
    <section className="page" aria-labelledby="titre-limites">
      <h1 id="titre-limites">Limites</h1>
      <p className="chapo">
        Ton résultat mesure une seule chose : la proximité entre tes réponses et les positions publiées des candidats et
        des partis, sur les questions retenues ici. C’est utile, mais c’est loin d’être tout ce qui compte pour voter.
      </p>

      <h2>Ce que l’app ne mesure pas</h2>
      <ul>
        <li><strong>La personnalité</strong> des candidats, leur tempérament, leur manière de décider.</li>
        <li><strong>La crédibilité</strong> : rien ne dit qu’une promesse sera tenue, ni comment elle le serait.</li>
        <li><strong>La capacité à gouverner</strong> : expérience, équipe, gestion de crise.</li>
        <li>
          <strong>La majorité parlementaire</strong> : un président sans majorité à l’Assemblée nationale ne peut pas
          appliquer seul son programme.
        </li>
        <li>
          <strong>La faisabilité juridique</strong> : une mesure peut être contraire à la Constitution, aux traités
          européens ou à des engagements internationaux.
        </li>
        <li>
          <strong>La faisabilité budgétaire</strong> : quand un coût estimé est disponible, il est affiché avec sa source ;
          sinon il ne l’est pas, et l’absence de coût affiché ne signifie pas que la mesure est gratuite.
        </li>
        <li>
          <strong>L’évolution des positions</strong> : une position est datée ; elle a pu changer depuis. Un vote passé
          ne garantit pas une position future.
        </li>
        <li>
          <strong>Le contexte</strong> : crises imprévues, conjoncture économique, situation internationale.
        </li>
      </ul>

      <h2>Les biais propres à l’app</h2>
      <ul>
        <li>
          <strong>Sujets absents</strong> : de nombreux sujets ne sont pas couverts. Un candidat peut être très proche de
          toi sur un sujet qui n’est pas ici, ou très éloigné.
        </li>
        <li>
          <strong>Choix des questions</strong> : sélectionner une question, c’est déjà faire un choix. Nous avons surtout
          retenu des questions qui départagent les candidats et qui peuvent être documentées, plus quelques questions
          consensuelles pour montrer le paysage d’ensemble. Une autre sélection donnerait un autre résultat.
        </li>
        <li>
          <strong>Formulation</strong> : malgré nos relectures, une formulation peut paraître orientée à certains. Le simple
          fait de réduire un sujet à une question à échelle (-2 à +2) le simplifie.
        </li>
        <li>
          <strong>Nombre de questions par thème</strong> : un thème qui compte plus de questions pèse davantage dans le score
          tant que tu ne modifies pas les poids.
        </li>
        <li>
          <strong>Poids égaux par défaut</strong> : tous les thèmes comptent autant au départ. Ce n’est probablement pas ton
          cas : ajuste les curseurs et regarde le test de bascule.
        </li>
        <li>
          <strong>Positions manquantes</strong> : un candidat non positionné ou dont la position n’est pas encore vérifiée
          est exclu de la question. Sa couverture baisse, mais son score repose alors sur moins de questions : regarde
          toujours les deux ensemble.
        </li>
        <li>
          <strong>Couverture inégale des candidats</strong> : certains candidats ont publié un programme complet, d’autres
          un programme partiel ou aucun programme à ce jour. Leur couverture est donc très différente, et un score
          élevé sur peu de questions ne se compare pas à un score sur toutes.
        </li>
        <li>
          <strong>D’où viennent les positions</strong> : programmes, déclarations publiques ou votes au Parlement, chacun
          pris à une date donnée. Elles ne sont ni des intentions devinées ni des sondages, et elles ont pu évoluer
          depuis leur date.
        </li>
        <li>
          <strong>Positions de parti</strong> : faute de position personnelle, celle de son propre parti est utilisée (elle
          est alors étiquetée). Un candidat peut s’en écarter.
        </li>
        <li>
          <strong>Candidats et partis</strong> : un candidat qui reprend les positions de son parti a, sur ces questions,
          exactement le même score que lui. C’est pourquoi candidats et partis sont classés dans deux listes séparées :
          sinon, un camp représenté deux fois occuperait deux places d’une même liste, souvent « ex æquo ».
        </li>
        <li>
          <strong>Promesses et votes passés</strong> : quand les deux existent, le score retient la promesse ; un écart
          entre ce qui a été voté et ce qui est promis n’entre pas dans le score, mais il est affiché dans le détail.
        </li>
        <li>
          <strong>Une échelle commune</strong> : traduire une proposition sur l’échelle -2 à +2 demande une interprétation.
          Chaque position renvoie à sa source pour que tu puisses juger par toi-même.
        </li>
        <li>
          <strong>Le calcul lui-même</strong> : la formule d’accord est un choix parmi d’autres possibles. Elle est
          entièrement décrite dans la <a href={href({ nom: 'methode' })}>méthode</a>.
        </li>
        <li>
          <strong>Erreurs possibles</strong> : malgré la vérification, une erreur peut subsister. Les sources sont là pour
          que tu puisses contrôler.
        </li>
      </ul>

      <div className="encadre" role="note">
        <p>
          <strong>En résumé</strong> : le résultat est un point de départ pour réfléchir et aller lire les programmes, pas
          une consigne de vote.
        </p>
      </div>
    </section>
  )
}
