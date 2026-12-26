import { useEffect, useLayoutEffect, useRef } from 'react'
import { useRoute, href, type Route } from './router'
import { contientFactice, questionParId } from './content/load'
import BarriereErreur from './components/BarriereErreur'
import Commenter from './components/Commenter'
import Accueil from './screens/Accueil'
import Carte from './screens/Carte'
import QuestionFlow from './screens/QuestionFlow'
import Resultats from './screens/Resultats'
import Methode from './screens/Methode'
import Limites from './screens/Limites'
import Journal from './screens/Journal'
import Parametres from './screens/Parametres'
import Lexique from './screens/Lexique'
import './couleurs.css' // en dernier : complète les feuilles des écrans

const NOM_APP = 'Boussole 2027'

/** Titre de l'onglet pour chaque écran (annoncé par les lecteurs d'écran à chaque changement). */
function titreDeRoute(route: Route): string {
  switch (route.nom) {
    case 'accueil': return NOM_APP
    case 'carte': return `Carte des quêtes — ${NOM_APP}`
    case 'question': {
      const q = questionParId.get(route.id)
      return `${q ? q.intitule : 'Question introuvable'} — ${NOM_APP}`
    }
    case 'resultats': return `Résultats — ${NOM_APP}`
    case 'methode': return `Méthode — ${NOM_APP}`
    case 'limites': return `Limites — ${NOM_APP}`
    case 'journal': return `Journal de bord — ${NOM_APP}`
    case 'lexique': return `Lexique — ${NOM_APP}`
    case 'parametres': return `Mes données — ${NOM_APP}`
  }
}

const LIENS: Array<{ route: Route; libelle: string; actif: Array<Route['nom']> }> = [
  { route: { nom: 'carte' }, libelle: 'Quêtes', actif: ['carte', 'question'] },
  { route: { nom: 'lexique' }, libelle: 'Lexique', actif: ['lexique'] },
  { route: { nom: 'resultats' }, libelle: 'Résultats', actif: ['resultats'] },
  { route: { nom: 'journal' }, libelle: 'Journal', actif: ['journal'] },
  { route: { nom: 'methode' }, libelle: 'Méthode', actif: ['methode'] },
  { route: { nom: 'limites' }, libelle: 'Limites', actif: ['limites'] },
  { route: { nom: 'parametres' }, libelle: 'Mes données', actif: ['parametres'] },
]

export default function App() {
  const route = useRoute()
  const cle = href(route)
  const main = useRef<HTMLElement>(null)
  const premierRendu = useRef(true)
  const titre = titreDeRoute(route)
  const theme = route.nom === 'question' ? questionParId.get(route.id)?.theme_id : undefined

  // La couleur du thème habille toute la page de la question.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme ?? ''
  }, [theme])

  // Endroit précis visé dans l'écran : un thème de la carte des quêtes, un mot du lexique.
  const cible = route.nom === 'carte' && route.id ? `quete-${route.id}` : route.nom === 'lexique' && route.id ? `terme-${route.id}` : ''

  // Changement d'écran : titre de l'onglet, retour en haut de page et focus sur le contenu
  // (sinon, sur mobile, on arrive au milieu de l'écran suivant et un lecteur d'écran n'annonce rien).
  useEffect(() => {
    document.title = titre
    const premier = premierRendu.current
    premierRendu.current = false
    const vise = cible ? document.getElementById(cible) : null
    if (vise) {
      if (!vise.hasAttribute('tabindex')) vise.setAttribute('tabindex', '-1')
      vise.focus({ preventScroll: true })
      vise.scrollIntoView?.({ block: 'start' })
      return
    }
    if (premier) return
    try {
      window.scrollTo(0, 0)
    } catch {
      /* environnement sans défilement */
    }
    const h1 = main.current?.querySelector('h1')
    if (h1) {
      if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1')
      h1.focus()
    } else main.current?.focus()
  }, [cle, titre, cible])

  return (
    <div className="app">
      {contientFactice && (
        <p className="bandeau-factice" role="note">
          FACTICE — données de démonstration, ni réelles ni sourcées. Ne pas utiliser pour se faire un avis.
        </p>
      )}
      <header className="entete">
        <a href={href({ nom: 'accueil' })} className="logo" aria-current={route.nom === 'accueil' ? 'page' : undefined}>
          {NOM_APP}
        </a>
        <nav aria-label="Navigation principale">
          {LIENS.map((l) => (
            <a key={l.libelle} href={href(l.route)} aria-current={l.actif.includes(route.nom) ? 'page' : undefined}>
              {l.libelle}
            </a>
          ))}
        </nav>
      </header>
      <main className="contenu" ref={main} tabIndex={-1}>
        <BarriereErreur>
          {route.nom === 'accueil' && <Accueil />}
          {route.nom === 'carte' && <Carte />}
          {route.nom === 'question' && <QuestionFlow id={route.id} />}
          {route.nom === 'resultats' && <Resultats />}
          {route.nom === 'methode' && <Methode />}
          {route.nom === 'limites' && <Limites />}
          {route.nom === 'journal' && <Journal />}
          {route.nom === 'lexique' && <Lexique id={route.id} />}
          {route.nom === 'parametres' && <Parametres />}
        </BarriereErreur>
      </main>
      <Commenter />
    </div>
  )
}
