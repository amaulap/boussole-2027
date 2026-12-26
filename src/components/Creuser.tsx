/**
 * « Creuser » : des cartes courtes, une question chacune, qui mènent à d'autres cartes.
 * Elles s'ouvrent par-dessus la page, là où la question se pose : le lecteur ne perd jamais sa place.
 */
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { carteParId } from '../content/load'
import { ANGLES, type Carte } from '../content/schemas'
import { store, useEtat } from '../state/store'
import { melanger, nouvelleGraine } from '../util/aleatoire'
import { insecables } from '../util/lexique'
import Commenter from './Commenter'
import { IndicateurParId } from './GraphIndicateur'
import SourcesDepliables from './SourcesDepliables'
import TexteLexique from './TexteLexique'

function Boutons({ cartes, onOuvrir }: { cartes: Carte[]; onOuvrir: (id: string) => void }) {
  const lues = useEtat().cartes_lues
  return (
    <ul className="portes">
      {cartes.map((c) => (
        <li key={c.id}>
          <button type="button" className="porte" aria-haspopup="dialog" onClick={() => onOuvrir(c.id)}>
            <span>{insecables(c.question)}</span>
            <span className="porte-etat">{lues.includes(c.id) ? '✓ lue' : '→'}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

const existantes = (ids: string[]) => ids.flatMap((id) => carteParId.get(id) ?? [])

/** Portes vers quelques cartes, à poser à l'endroit où la question vient au lecteur. Sans titre : simples liens. */
export function LiensCartes({ ids, titre }: { ids: string[]; titre?: string }) {
  const [ouverte, setOuverte] = useState<string | null>(null)
  const cartes = existantes(ids)
  if (cartes.length === 0) return null
  return (
    <div className={titre ? 'creuser' : 'creuser creuser-discret'}>
      {titre && <p className="camp">{titre}</p>}
      <Boutons cartes={cartes} onOuvrir={setOuverte} />
      {ouverte && <FenetreCarte depart={ouverte} onFermer={() => setOuverte(null)} />}
    </div>
  )
}

/** Le pochoir : toutes les cartes d'un sujet, rangées sous les mêmes angles d'un sujet à l'autre. */
export function GrilleCartes({ ids }: { ids: string[] }) {
  const [ouverte, setOuverte] = useState<string | null>(null)
  const lues = useEtat().cartes_lues
  const cartes = existantes(ids)
  if (cartes.length === 0) return null
  return (
    <section className="pile" aria-labelledby="creuser-titre">
      <h3 id="creuser-titre">Creuser le sujet</h3>
      <p className="muet">
        Ouvre ce qui t’intrigue, ignore le reste. Déjà ouvertes : {cartes.filter((c) => lues.includes(c.id)).length} sur {cartes.length}.
      </p>
      {ANGLES.map(({ id, titre }) => {
        const duGroupe = cartes.filter((c) => c.angle === id)
        return duGroupe.length > 0 && (
          <div key={id} className="creuser">
            <h4>{titre}</h4>
            <Boutons cartes={duGroupe} onOuvrir={setOuverte} />
          </div>
        )
      })}
      {ouverte && <FenetreCarte depart={ouverte} onFermer={() => setOuverte(null)} />}
    </section>
  )
}

function FenetreCarte({ depart, onFermer }: { depart: string; onFermer: () => void }) {
  const [chemin, setChemin] = useState([depart])
  const [graine] = useState(nouvelleGraine) // aucun camp ne parle toujours en premier
  const ref = useRef<HTMLDialogElement>(null)
  const titre = useRef<HTMLHeadingElement>(null)
  const id = chemin[chemin.length - 1]
  useEffect(() => {
    const d = ref.current
    if (!d || d.open) return
    if (typeof d.showModal === 'function') d.showModal()
    else d.setAttribute('open', '')
  }, [])
  useEffect(() => {
    store.carteLue(id)
    if (ref.current) ref.current.scrollTop = 0
    titre.current?.focus()
  }, [id])
  const fermer = () => {
    if (typeof ref.current?.close === 'function') ref.current.close()
    else onFermer()
  }
  const c = carteParId.get(id)
  if (!c) return null
  const suite = existantes(c.suite)
  return createPortal(
    <dialog
      ref={ref} className="fenetre-lexique fenetre-carte" data-ancre={`carte:${c.id}`} aria-labelledby="fenetre-carte-titre"
      onClose={(e) => { if (e.target === e.currentTarget) onFermer() }}
      onClick={(e) => { if (e.target === e.currentTarget) fermer() }}
    >
      <div className="fenetre-lexique-contenu pile">
        <div className="fenetre-carte-barre">
          {chemin.length > 1
            ? <button type="button" className="lien" onClick={() => setChemin((x) => x.slice(0, -1))}>← Carte précédente</button>
            : <span className="camp">{ANGLES.find((a) => a.id === c.angle)?.titre}</span>}
          <button type="button" className="lien" onClick={fermer}>Fermer</button>
        </div>
        <h2 id="fenetre-carte-titre" ref={titre} tabIndex={-1}>{insecables(c.question)}</h2>
        <p className="eclairage-court"><TexteLexique key={c.id} texte={c.en_bref} /></p>
        <ul className="carte-points">{c.points.map((p) => <li key={p}><TexteLexique texte={p} /></li>)}</ul>
        {c.indicateur_ids.map((i) => <IndicateurParId key={i} id={i} />)}
        {c.camps && (
          <div className="carte-camps">
            {melanger(c.camps, graine).map((x) => <div key={x.titre}><strong>{x.titre}</strong><p><TexteLexique texte={x.texte} /></p></div>)}
          </div>
        )}
        <SourcesDepliables ids={c.source_ids} />
        {suite.length > 0 && (
          <div className="creuser">
            <p className="camp">Et ensuite ?</p>
            <Boutons cartes={suite} onOuvrir={(x) => setChemin((ch) => [...ch, x])} />
          </div>
        )}
        <button type="button" className="bouton" onClick={fermer}>Revenir à la question</button>
        <Commenter />
      </div>
    </dialog>,
    document.body,
  )
}
