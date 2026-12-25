/**
 * <TexteLexique texte="…" /> : affiche un texte dont les mots du lexique sont cliquables.
 * Le clic ouvre une fenêtre avec la définition, « pourquoi ça compte » et les sources.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { lexique } from '../content/load'
import type { Terme } from '../content/schemas'
import { href } from '../router'
import { decouper, insecables } from '../util/lexique'
import Commenter from './Commenter'
import SourcesDepliables from './SourcesDepliables'

export default function TexteLexique({ texte }: { texte: string }) {
  const [ouvert, setOuvert] = useState<Terme | null>(null)
  const morceaux = useMemo(() => decouper(insecables(texte), lexique), [texte])
  return (
    <>
      {morceaux.map((m, i) =>
        typeof m === 'string' ? m : (
          // Un <button> forme un bloc insécable et rejette la ponctuation à la ligne : on garde un élément en ligne.
          <span
            key={i} role="button" tabIndex={0} className="mot-lexique" aria-haspopup="dialog"
            onClick={() => setOuvert(m.terme)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return
              e.preventDefault()
              setOuvert(m.terme)
            }}
          >
            {m.texte}
          </span>
        ),
      )}
      {ouvert && createPortal(<FenetreDefinition terme={ouvert} onFermer={() => setOuvert(null)} />, document.body)}
    </>
  )
}

function FenetreDefinition({ terme: t, onFermer }: { terme: Terme; onFermer: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d || d.open) return
    // showModal gère le focus, la touche Échap et le retour au mot cliqué.
    if (typeof d.showModal === 'function') d.showModal()
    else d.setAttribute('open', '')
  }, [])
  const fermer = () => {
    if (typeof ref.current?.close === 'function') ref.current.close()
    else onFermer()
  }
  return (
    <dialog
      ref={ref}
      className="fenetre-lexique"
      data-ancre={`lexique:${t.id}`}
      aria-labelledby="fenetre-lexique-titre"
      onClose={onFermer}
      onClick={(e) => { if (e.target === e.currentTarget) fermer() }}
    >
      <div className="fenetre-lexique-contenu">
        <h2 id="fenetre-lexique-titre">{t.terme}</h2>
        <p>{t.definition}</p>
        <p><strong>Pourquoi ça compte :</strong> {t.pourquoi}</p>
        <SourcesDepliables ids={t.source_ids} />
        <div className="rangee-boutons">
          <button type="button" className="bouton" onClick={fermer}>Compris</button>
          <a className="bouton bouton-secondaire" href={href({ nom: 'lexique', id: t.id })} onClick={fermer}>Voir le lexique</a>
        </div>
        <Commenter />
      </div>
    </dialog>
  )
}
