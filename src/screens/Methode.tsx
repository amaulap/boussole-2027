import { href } from '../router'
import { accord } from '../engine/util'
import type { ValeurPosition } from '../content/schemas'
import { libellePosition } from '../util/libelles'
import './pages.css'

/**
 * EXEMPLE PÉDAGOGIQUE de calcul. Ces valeurs ne sont PAS des données : elles illustrent la formule
 * avec un joueur et une « Proposition X » imaginaires. Les résultats affichés sont calculés ici,
 * avec les mêmes formules que le moteur (src/engine/score.ts).
 */
const EXEMPLE: Array<{ question: string; joueur: ValeurPosition; candidat: ValeurPosition | null; importance: number; poidsTheme: number }> = [
  { question: 'Question 1 (thème « Alpha »)', joueur: 2, candidat: 1, importance: 2, poidsTheme: 1 },
  { question: 'Question 2 (thème « Bêta »)', joueur: -1, candidat: 2, importance: 1, poidsTheme: 0.5 },
  { question: 'Question 3 (thème « Bêta »)', joueur: 0, candidat: null, importance: 3, poidsTheme: 0.5 },
]

/** Échelle des positions, de -2 à +2 (table « nuance contre désaccord », calculée par le moteur). */
const ECHELLE: ValeurPosition[] = [-2, -1, 0, 1, 2]

function calculExemple() {
  const lignes = EXEMPLE.map((l) => ({
    ...l,
    accord: l.candidat === null ? null : accord(l.joueur, l.candidat),
    poids: l.importance * l.poidsTheme,
  }))
  const positionnees = lignes.filter((l) => l.accord !== null)
  const sommePoids = positionnees.reduce((s, l) => s + l.poids, 0)
  const sommeAccordPoids = positionnees.reduce((s, l) => s + (l.accord ?? 0) * l.poids, 0)
  return {
    lignes,
    sommePoids,
    sommeAccordPoids,
    score: sommePoids > 0 ? sommeAccordPoids / sommePoids : null,
    couverture: positionnees.length / lignes.length,
    nbPositionnees: positionnees.length,
  }
}

const nf = (x: number, max = 3) => x.toLocaleString('fr-FR', { maximumFractionDigits: max })
const pct = (x: number) => `${nf(x * 100, 0)} %`
const signe = (x: number) => (x > 0 ? `+${x}` : `${x}`)

export default function Methode() {
  const ex = calculExemple()
  return (
    <section className="page" aria-labelledby="titre-methode">
      <h1 id="titre-methode">Méthode</h1>
      <p className="chapo">
        Tout ce qui sert à calculer ton résultat est décrit ici. Le code est sous licence libre MIT et le contenu
        sous licence CC BY-SA 4.0 : tout peut être relu, vérifié et réutilisé.
      </p>

      <h2>1. Tes réponses</h2>
      <ul>
        <li>
          <strong>Position</strong> sur une échelle de <strong>-2 à +2</strong> : -2 = fortement contre la mesure telle
          qu’elle est formulée, -1 = plutôt contre, 0 = neutre, +1 = plutôt pour, +2 = fortement pour.
        </li>
        <li>
          <strong>Importance</strong> de la question pour toi, de <strong>0 à 3</strong>. Une importance de 0 retire la
          question du score sans la retirer de la couverture.
        </li>
        <li>
          <strong>« Je ne sais pas »</strong> : la question est exclue du score <em>et</em> de la couverture.
        </li>
      </ul>

      <h2>2. Les formules</h2>
      <p>Pour chaque question <code>q</code> à laquelle tu as répondu (hors « je ne sais pas ») et chaque candidat ou parti <code>c</code> :</p>
      <pre className="formule" role="region" aria-label="Formules du score" tabIndex={0}>{`accord(q, c)  = 1 − |ta position − position de c| / 4     (entre 0 et 1)
poids(q)      = ton importance(q) × poids du thème de q
score(c)      = Σ accord × poids  /  Σ poids
                (somme sur les questions où c est positionné)
couverture(c) = nb de questions où c est positionné
                / nb de questions auxquelles tu as répondu`}</pre>
      <ul>
        <li>
          L’accord vaut 1 (100 %) si vos positions sont identiques et 0 si elles sont opposées (-2 contre +2). Chaque cran
          d’écart retire 0,25.
        </li>
        <li>
          Le <strong>poids du thème</strong> se règle avec un curseur de 0 à 100 % sur l’écran des résultats. Par défaut,
          tous les thèmes sont à 100 % (poids égaux). Un bouton « remettre les poids à égalité » rétablit ce réglage.
        </li>
        <li>
          Si la somme des poids est nulle pour un candidat (aucune question positionnée, ou toutes les importances à 0),
          son score n’est <strong>pas calculé</strong> : l’app affiche une absence de score plutôt qu’un 0 trompeur.
        </li>
        <li>
          La <strong>couverture</strong> est toujours affichée à côté du score : un candidat positionné sur peu de sujets
          n’est pas comparable à un candidat positionné sur tous.
        </li>
        <li>
          Le détail par thème compte les questions « en accord » : celles où l’écart est de 0 ou 1 cran (accord ≥ 0,75).
        </li>
      </ul>

      <h3>Nuance contre désaccord</h3>
      <p>
        Le tableau donne l’accord pour chaque paire de positions (ligne : ta position ; colonne : celle du candidat ou du
        parti). Chaque cran d’écart retire 25 points, quel que soit l’endroit de l’échelle où il se trouve.
      </p>
      <div className="table-defile" role="region" aria-label="Tableau de l’accord selon les deux positions" tabIndex={0}>
        <table>
          <caption className="discret">Accord selon ta position (lignes) et celle du candidat ou du parti (colonnes)</caption>
          <thead>
            <tr>
              <th scope="col">Toi \ Candidat</th>
              {ECHELLE.map((pc) => (
                <th key={pc} scope="col" title={libellePosition(pc)}>{signe(pc)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ECHELLE.map((pj) => (
              <tr key={pj}>
                <th scope="row" title={libellePosition(pj)}>{signe(pj)}</th>
                {ECHELLE.map((pc) => (
                  <td key={pc}>{pct(accord(pj, pc))}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Conséquence : « plutôt pour » face à « plutôt contre » (+1 / -1), deux camps opposés, donne le même accord (
        {pct(accord(1, -1))}) que « fortement pour » face à « neutre » (+2 / 0), une différence d’intensité sans
        opposition ({pct(accord(2, 0))}). L’échelle traite donc une nuance et un désaccord de camp de la même façon
        lorsqu’ils sont séparés par le même nombre de crans.
      </p>
      <p>
        Une échelle alternative, qui creuserait l’écart entre deux camps opposés, est <strong>à l’étude</strong>. Elle
        n’est <strong>pas utilisée</strong> : tous les scores affichés reposent sur l’échelle ci-dessus. Si elle devait
        être adoptée, cette page le dirait et la décrirait.
      </p>

      <h3>Seules les positions vérifiées comptent</h3>
      <p>
        Une position n’entre dans le calcul que si son statut est <strong>« vérifié »</strong> (source primaire citée et
        datée : programme, déclaration publique ou vote au Parlement). Les positions « à vérifier » et « non positionné »
        sont exclues du score : pour ce candidat, la question compte comme non positionnée et fait baisser sa
        couverture. Pendant la phase à l’aveugle, elles sont seulement comptées (« N sans position vérifiée ») ; après
        la révélation, le détail par question indique pour chacun « position à vérifier » ou « non positionné ».
      </p>

      <h3>Promesse ou vote passé</h3>
      <p>
        Pour une même question, un candidat ou un parti peut avoir une <strong>promesse</strong> (programme ou
        déclaration) et un <strong>vote réel</strong> au Parlement. C’est la promesse qui entre dans le score : elle dit
        ce qui est proposé pour 2027. Le vote est affiché à part, comme position passée. S’il n’y a pas de promesse
        vérifiée, le vote réel sert de position (étiqueté « vote au Parlement »).
      </p>

      <h2>3. Exemple de calcul</h2>
      <div className="encadre exemple" role="note" aria-label="Exemple pédagogique">
        <p>
          <strong>Exemple pédagogique, pas une donnée.</strong> Le joueur, la « Proposition X », les thèmes « Alpha » et
          « Bêta » et toutes les valeurs ci-dessous sont imaginaires. Ils servent seulement à montrer le calcul.
        </p>
        <div className="table-defile" role="region" aria-label="Tableau de l’exemple de calcul" tabIndex={0}>
          <table>
            <caption className="discret">Réponses imaginaires d’un joueur et positions d’une Proposition X imaginaire</caption>
            <thead>
              <tr>
                <th scope="col">Question</th>
                <th scope="col">Toi</th>
                <th scope="col">X</th>
                <th scope="col">Accord</th>
                <th scope="col">Importance × poids du thème</th>
              </tr>
            </thead>
            <tbody>
              {ex.lignes.map((l) => (
                <tr key={l.question}>
                  <th scope="row">{l.question}</th>
                  <td>{signe(l.joueur)}</td>
                  <td>{l.candidat === null ? 'non positionné' : signe(l.candidat)}</td>
                  <td>
                    {l.accord === null
                      ? '—'
                      : `1 − |${signe(l.joueur)} − (${signe(l.candidat as number)})| / 4 = ${nf(l.accord)}`}
                  </td>
                  <td>
                    {l.importance} × {pct(l.poidsTheme)} = {nf(l.poids)}
                    {l.accord === null && ' (non compté)'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Score de X = ({ex.lignes.filter((l) => l.accord !== null).map((l) => `${nf(l.accord as number)} × ${nf(l.poids)}`).join(' + ')}) / (
          {ex.lignes.filter((l) => l.accord !== null).map((l) => nf(l.poids)).join(' + ')}) = {nf(ex.sommeAccordPoids)} /{' '}
          {nf(ex.sommePoids)} = <strong>{ex.score === null ? 'non calculé' : pct(ex.score)}</strong>
        </p>
        <p>
          Couverture de X = {ex.nbPositionnees} / {ex.lignes.length} = <strong>{pct(ex.couverture)}</strong> (X n’est pas
          positionné sur la question 3).
        </p>
      </div>

      <h2>4. Test de bascule (analyse de sensibilité)</h2>
      <p>
        Pour chaque thème, l’app fait varier le poids de <em>ce seul thème</em> de 0 à 100 %, les autres restant fixes,
        et cherche le seuil à partir duquel le premier du classement change. Elle l’affiche en clair, par exemple :
        « si tel thème compte pour plus de N %, tel candidat passe devant tel autre ». Si aucun poids de ce thème ne
        change le premier, ton classement en tête ne dépend pas du poids de ce thème. Si le nouveau premier ne reste en
        tête que sur une partie de la plage (par exemple, à 0 % son score n’est plus calculable), la phrase donne les
        deux bornes : « plus de N % et moins de M % ». Les seuils sont arrondis vers l’intérieur de la plage, pour que la
        phrase reste vraie. Candidats et partis sont classés séparément, chacun avec son propre test. En cas d’égalité
        en tête, l’un des ex æquo est pris comme référence par une règle technique (couverture la plus élevée, puis
        ordre des identifiants internes), qui ne traduit aucune préférence ; l’écran Résultats le signale. Si aucun
        score n’est calculable avec les poids choisis, il n’y a pas de premier et aucun test n’est affiché.
      </p>

      <h2>5. Faits, projections et valeurs</h2>
      <ul>
        <li><strong>Fait</strong> : une mesure sourcée (statistique officielle, résultat d’un vote…).</li>
        <li>
          <strong>Projection</strong> : une prévision d’un organisme, toujours accompagnée de ses hypothèses. Une
          projection peut se tromper.
        </li>
        <li>
          <strong>Valeur</strong> : un choix moral ou politique, sans bonne réponse. Aucune donnée ne peut trancher à ta
          place.
        </li>
      </ul>
      <p>
        Chaque argument porte l’une de ces trois étiquettes. Le niveau de consensus des experts (fort, partiel, divisé,
        ou non applicable pour une question de valeur) est indiqué avec sa source.
      </p>

      <h2>6. D’où viennent les positions</h2>
      <ul>
        <li><strong>Programme</strong> officiel d’un candidat ou d’un parti (lien vers le document).</li>
        <li><strong>Déclaration publique datée</strong> (discours, entretien, communiqué).</li>
        <li>
          <strong>Vote réel</strong> à l’Assemblée nationale, au Sénat ou au Parlement européen. Les votes passés sont
          distingués des promesses (voir « Promesse ou vote passé » plus haut).
        </li>
        <li>
          Si un candidat ne s’est pas prononcé sur une question, il reçoit la position vérifiée de{' '}
          <strong>son propre parti</strong> (celui dont il est membre ou dirigeant, jamais un parti qui le soutient
          sans être le sien) : <strong>elle est alors étiquetée « position du parti »</strong> après la révélation.
          Pendant la phase à l’aveugle, elle est fusionnée avec la proposition du parti, pour ne rien laisser deviner.
        </li>
        <li>
          Le programme publié par le dirigeant d’un parti qui en est le candidat vaut programme de ce parti.
          L’intervention de l’orateur d’un groupe parlementaire (en commission ou au nom du groupe en séance) vaut
          déclaration du parti qui structure ce groupe ; la source précise alors qui parle, pour quel groupe, devant
          quelle instance et à quelle date.
        </li>
      </ul>
      <p>Chaque position est accompagnée de sa source et de sa date ; chaque fiche indique sa date de mise à jour.</p>

      <h2>7. Neutralité de la présentation</h2>
      <ul>
        <li>Même gabarit pour tous ; pas de couleurs de partis, de photos ni de logos.</li>
        <li>
          L’ordre des arguments et des propositions est tiré au hasard, y compris les deux arguments de l’avocat du
          diable quand ta réponse est neutre.
        </li>
        <li>Candidats et partis sont classés dans deux listes séparées.</li>
        <li>
          <strong>Phase à l’aveugle</strong> : les propositions sont désignées par des lettres (A, B, C…). Les noms ne
          sont révélés qu’à la fin.
        </li>
        <li>Au moins deux arguments pour et deux contre par question, de longueur comparable.</li>
      </ul>

      <h2>8. Les paris, les jeux et les cartes</h2>
      <ul>
        <li>
          <strong>Les paris</strong> ne sont jamais notés et n’entrent dans aucun score. Ils servent à comparer ton
          intuition avec la mesure.
        </li>
        <li>
          <strong>Les jeux « à toi de choisir »</strong> reprennent des options chiffrées par une même étude, pour que la
          comparaison soit honnête. Quand aucune source ne compare les options, il n’y a pas de jeu. Ton choix n’est pas
          enregistré.
        </li>
        <li>
          <strong>Les cartes</strong> partent des questions qu’un lecteur peut se poser. Elles citent leurs sources et
          disent « nous n’avons pas trouvé » quand la réponse manque. Une carte ne repose jamais sur la seule presse.
        </li>
        <li>
          <strong>Les calculs faits par l’app</strong> (une moyenne, un prix au litre) sont signalés comme tels.
        </li>
        <li>
          <strong>Le contour de la carte de France</strong> est simplifié. La place des lieux est approchée.
        </li>
      </ul>

      <h2>9. Règle « zéro invention »</h2>
      <p>
        Aucun chiffre sans source (valeur, unité, période, organisme, lien, date de consultation). Aucune position sans
        source primaire. Quand une source est introuvable, on ne comble pas le trou :
      </p>
      <ul>
        <li><strong>« à vérifier »</strong> : une piste existe mais n’a pas encore été contrôlée ; exclue du score.</li>
        <li><strong>« non positionné »</strong> : aucune position trouvée ; exclue du score.</li>
        <li>Une donnée de référence absente est affichée « donnée non disponible ».</li>
      </ul>
      <p>
        Le contenu est validé automatiquement à chaque construction de l’app : une source manquante fait échouer la
        construction.
      </p>

      <h2>10. Signaler une erreur</h2>
      <p>
        Une erreur, une source mal citée, une formulation qui te paraît orientée ? Le guide de contribution
        (fichier CONTRIBUTING.md du dépôt du projet) explique comment la signaler et comment proposer une correction,
        sources à l’appui.
      </p>

      <p>
        Voir aussi : <a href={href({ nom: 'limites' })}>ce que l’app ne mesure pas</a>.
      </p>
    </section>
  )
}
