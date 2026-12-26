import { content, questionsDuTheme } from '../content/load'
import { href } from '../router'
import './pages.css'

export default function Accueil() {
  const themes = [...content.themes].sort((a, b) => a.ordre - b.ordre)
  const nbThemes = themes.length
  const nbQuestions = content.questions.length
  return (
    <section className="page" aria-labelledby="titre-accueil">
      <div className="accueil-tete">
        <h1 id="titre-accueil">Boussole 2027</h1>
        <p className="chapo">
          Un jeu pour te faire un avis <strong>éclairé, sourcé et personnel</strong> avant les élections de 2027.
        </p>
        <p>
          L’app ne te dit jamais pour qui voter : elle rend visibles les faits, les arbitrages et tes propres préférences.
        </p>
        <a className="bouton" href={href({ nom: 'carte' })}>Commencer</a>
      </div>

      <h2>{nbThemes} {nbThemes > 1 ? 'thèmes' : 'thème'}, {nbQuestions} {nbQuestions > 1 ? 'questions' : 'question'}</h2>
      <ul className="tuiles">
        {themes.map((t) => (
          <li key={t.id} data-theme={t.id}>
            <a href={href({ nom: 'carte', id: t.id })}>
              <span className="tuile-icone" aria-hidden="true">{t.icone}</span>
              <strong>{t.titre}</strong>
              <span>{questionsDuTheme(t.id).length} {questionsDuTheme(t.id).length > 1 ? 'questions' : 'question'}</span>
            </a>
          </li>
        ))}
      </ul>

      <h2>Comment ça marche</h2>
      <ol className="pas">
        <li>
          <span aria-hidden="true">🎲</span>
          <div><strong>Fais un pari</strong> sur un chiffre, sans te renseigner avant. Puis découvre le vrai, avec sa source.</div>
        </li>
        <li>
          <span aria-hidden="true">🔎</span>
          <div>
            <strong>Regarde où on en est</strong> : les faits clés, un petit jeu quand le sujet s’y prête, et des{' '}
            <strong>cartes</strong> qui répondent aux questions qu’on se pose. Les mots{' '}
            <a href={href({ nom: 'lexique' })}>expliqués</a> se touchent aussi.
          </div>
        </li>
        <li>
          <span aria-hidden="true">💬</span>
          <div>
            <strong>Écoute les deux camps</strong>, face à face sur les vrais points de désaccord. Chaque argument est
            étiqueté « fait », « projection » ou « valeur ».
          </div>
        </li>
        <li>
          <span aria-hidden="true">🧭</span>
          <div>
            <strong>Donne ta position</strong>, et l’importance que tu accordes à la question. Tu peux aussi répondre
            « je ne sais pas ».
          </div>
        </li>
        <li>
          <span aria-hidden="true">🎭</span>
          <div>
            <strong>À la fin seulement, les noms apparaissent</strong> : tu vois avec qui tu es d’accord, sur quoi, et à quel
            point ce résultat dépend du poids que tu donnes à chaque thème.
          </div>
        </li>
      </ol>

      <h2>Notre promesse de neutralité</h2>
      <div className="deux-colonnes">
        <div>
          <h3>Ce que l’app fait</h3>
          <ul>
            <li>Même présentation pour tous les candidats et tous les partis.</li>
            <li>Au moins deux arguments pour et deux contre par question, dans leur version la plus solide.</li>
            <li>Ordre des arguments tiré au hasard : aucun camp ne parle toujours en premier.</li>
            <li>Chaque chiffre et chaque position renvoient à une source consultable.</li>
            <li>La méthode de calcul est entièrement publiée.</li>
          </ul>
        </div>
        <div>
          <h3>Ce que l’app ne fait jamais</h3>
          <ul>
            <li>Te recommander un vote.</li>
            <li>Afficher un nom, une photo, un logo ou une couleur de parti avant la révélation finale.</li>
            <li>Inventer un chiffre ou une position : si une source manque, c’est affiché comme tel.</li>
            <li>Récompenser une opinion plutôt qu’une autre.</li>
          </ul>
        </div>
      </div>

      <div className="encadre" role="note">
        <p>
          <strong>Aucune donnée ne quitte ton appareil.</strong> Pas de compte, pas de traqueur, pas de mesure d’audience.
          Tes réponses restent dans le stockage local de ton navigateur, et tu peux tout effacer à tout moment depuis{' '}
          <a href={href({ nom: 'parametres' })}>Mes données</a>.
        </p>
      </div>

      <h2>Avant de jouer</h2>
      <ul>
        <li><a href={href({ nom: 'methode' })}>La méthode</a> : comment le score est calculé, d’où viennent les positions.</li>
        <li><a href={href({ nom: 'limites' })}>Les limites</a> : ce que l’app ne mesure pas.</li>
      </ul>

      <div className="actions">
        <a className="bouton" href={href({ nom: 'carte' })}>Commencer</a>
      </div>
    </section>
  )
}
