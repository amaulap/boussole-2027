/**
 * « Commenter » : le lecteur touche un passage (ou le surligne), et le formulaire s'ouvre en sachant de quoi il parle.
 * Rien ne part de l'app : elle montre d'abord ce qui sera transmis, puis ouvre un lien. À placer aussi dans chaque
 * fenêtre modale, qui rend le reste de la page inerte.
 */
import { useEffect, useRef, useState } from 'react'
import { ADRESSE_FORMULAIRE } from '../util/adresseFormulaire'
import { lienRetour, type Repere } from '../util/formulaire'
import { pageActuelle, pagePrivee, reperer } from '../util/reperer'

type Etat = { mode: 'repos' } | { mode: 'choix' } | { mode: 'pret'; repere: Repere }

export default function Commenter({ base = ADRESSE_FORMULAIRE }: { base?: string }) {
  const [etat, setEtat] = useState<Etat>({ mode: 'repos' })
  const ref = useRef<HTMLDivElement>(null)
  /** Mots surlignés, relevés avant que l'appui sur le bouton ne les efface. */
  const surligne = useRef<Repere | null>(null)
  const zone = () => ref.current?.closest('dialog') ?? document.querySelector('main') ?? document.body

  useEffect(() => {
    const quitter = () => setEtat({ mode: 'repos' })
    window.addEventListener('hashchange', quitter)
    return () => window.removeEventListener('hashchange', quitter)
  }, [])

  // Pendant le choix, un appui désigne un passage : il n'ouvre aucun lien et n'enregistre aucune réponse.
  useEffect(() => {
    if (etat.mode !== 'choix') return
    const auClic = (e: MouseEvent) => {
      const cible = e.target as Element
      if (ref.current?.contains(cible)) return
      e.preventDefault()
      e.stopPropagation()
      if (zone().contains(cible) && cible !== zone()) setEtat({ mode: 'pret', repere: reperer(cible, zone()) })
    }
    const auClavier = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      setEtat({ mode: 'repos' })
    }
    document.documentElement.dataset.choix = 'oui'
    document.addEventListener('click', auClic, true)
    document.addEventListener('keydown', auClavier, true)
    return () => {
      delete document.documentElement.dataset.choix
      document.removeEventListener('click', auClic, true)
      document.removeEventListener('keydown', auClavier, true)
    }
  }, [etat.mode])

  if (!base) return null

  const releverSelection = () => {
    const s = window.getSelection()
    const noeud = s && !s.isCollapsed ? s.anchorNode : null
    const cible = noeud instanceof Element ? noeud : noeud?.parentElement
    surligne.current = cible && zone().contains(cible) ? reperer(cible, zone(), s!.toString()) : null
  }
  const commencer = () => {
    const page = pageActuelle()
    if (surligne.current?.extrait) setEtat({ mode: 'pret', repere: surligne.current })
    else setEtat(pagePrivee(page) ? { mode: 'pret', repere: { page } } : { mode: 'choix' })
    surligne.current = null
  }
  const fermer = () => setEtat({ mode: 'repos' })

  return (
    <div className="commenter" ref={ref}>
      {etat.mode === 'repos' && (
        <button type="button" className="bouton commenter-bouton" onPointerDown={releverSelection} onClick={commencer}>
          <span aria-hidden="true">💬</span> Commenter
        </button>
      )}
      {etat.mode === 'choix' && (
        <div className="commenter-panneau" role="status">
          <p><strong>Touche le passage dont tu veux parler.</strong></p>
          <div className="rangee-boutons">
            <button type="button" className="lien" onClick={() => setEtat({ mode: 'pret', repere: { page: pageActuelle() } })}>Toute la page</button>
            <button type="button" className="lien" onClick={fermer}>Annuler</button>
          </div>
        </div>
      )}
      {etat.mode === 'pret' && (
        <div className="commenter-panneau" role="status">
          {etat.repere.extrait
            ? <blockquote>{etat.repere.extrait}</blockquote>
            : <p><strong>{etat.repere.endroit ?? 'Toute la page'}</strong></p>}
          <p className="petit muet">
            Le formulaire s’ouvre sur un autre site (Tally). Il reçoit ce passage et son emplacement, jamais tes réponses.
          </p>
          <div className="rangee-boutons">
            <a className="bouton" href={lienRetour(base, etat.repere, __VERSION__)} target="_blank" rel="noopener noreferrer" onClick={() => setTimeout(fermer)}>
              Écrire mon commentaire
            </a>
            {!pagePrivee(etat.repere.page) && <button type="button" className="lien" onClick={() => setEtat({ mode: 'choix' })}>Autre passage</button>}
            <button type="button" className="lien" onClick={fermer}>Annuler</button>
          </div>
        </div>
      )}
    </div>
  )
}
