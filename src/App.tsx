import { useRoute, href } from './router'
import { contientFactice } from './content/load'
import Accueil from './screens/Accueil'
import Carte from './screens/Carte'
import QuestionFlow from './screens/QuestionFlow'
import Resultats from './screens/Resultats'
import Methode from './screens/Methode'
import Limites from './screens/Limites'
import Journal from './screens/Journal'
import Parametres from './screens/Parametres'

export default function App() {
  const route = useRoute()
  return (
    <div className="app">
      {contientFactice && (
        <div className="bandeau-factice" role="alert">
          FACTICE — données de démonstration, ni réelles ni sourcées. Ne pas utiliser pour se faire un avis.
        </div>
      )}
      <header className="entete">
        <a href={href({ nom: 'accueil' })} className="logo">Boussole 2027</a>
        <nav aria-label="Navigation principale">
          <a href={href({ nom: 'carte' })}>Quêtes</a>
          <a href={href({ nom: 'resultats' })}>Résultats</a>
          <a href={href({ nom: 'journal' })}>Journal</a>
          <a href={href({ nom: 'methode' })}>Méthode</a>
          <a href={href({ nom: 'limites' })}>Limites</a>
          <a href={href({ nom: 'parametres' })}>Mes données</a>
        </nav>
      </header>
      <main className="contenu">
        {route.nom === 'accueil' && <Accueil />}
        {route.nom === 'carte' && <Carte />}
        {route.nom === 'question' && <QuestionFlow id={route.id} />}
        {route.nom === 'resultats' && <Resultats />}
        {route.nom === 'methode' && <Methode />}
        {route.nom === 'limites' && <Limites />}
        {route.nom === 'journal' && <Journal />}
        {route.nom === 'parametres' && <Parametres />}
      </main>
    </div>
  )
}
