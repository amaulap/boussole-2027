/**
 * Pari « classement » : la ligne France se glisse dans la liste, comme un titre dans une playlist.
 * Au doigt ou à la souris : on tire la ligne France. Au clavier : flèches haut et bas sur la même ligne.
 */
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { nomPays } from '../util/pays'

export default function ClassementAGlisser({ autres, onJouer }: {
  /** Codes des autres pays, du plus haut au plus bas. */
  autres: string[]
  onJouer: (rang: number) => void
}) {
  const nb = autres.length + 1
  // Départ tout en bas, la France bien visible hors du classement réel : aucune position suggérée.
  const [rang, setRang] = useState(nb - 1)
  const [touche, setTouche] = useState(false)
  const [decalage, setDecalage] = useState(0)
  const prise = useRef<{ y: number; rang: number } | null>(null)
  const ligne = useRef<HTMLLIElement>(null)
  const pas = useRef(56)
  useLayoutEffect(() => {
    const h = ligne.current?.offsetHeight
    if (h) pas.current = h + 6
  })
  const borner = (r: number) => Math.min(nb - 1, Math.max(0, r))
  const pays = [...autres.slice(0, rang), 'FR', ...autres.slice(rang)]

  const debut = (e: PointerEvent<HTMLLIElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId)
    prise.current = { y: e.clientY, rang }
    setTouche(true)
  }
  const bouge = (e: PointerEvent<HTMLLIElement>) => {
    const p = prise.current
    if (!p) return
    const dy = e.clientY - p.y
    const r = borner(p.rang + Math.round(dy / pas.current))
    setRang(r)
    // La ligne suit le doigt : on retire le déplacement déjà fait par le changement de rang.
    setDecalage(dy - (r - p.rang) * pas.current)
  }
  const fin = () => {
    prise.current = null
    setDecalage(0)
  }
  const clavier = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    setTouche(true)
    setRang((r) => borner(r + (e.key === 'ArrowUp' ? -1 : 1)))
  }

  return (
    <div>
      <p className="muet">Du plus haut au plus bas : fais glisser la France à la place que tu imagines.</p>
      <ol className="playlist">
        {pays.map((c, i) =>
          c === 'FR' ? (
            <li
              key="FR" ref={ligne} className={decalage ? 'playlist-ligne playlist-france prise' : 'playlist-ligne playlist-france'}
              style={{ transform: `translateY(${decalage}px)` }} tabIndex={0} role="slider" aria-label="Position de la France"
              aria-orientation="vertical" aria-valuemin={1} aria-valuemax={nb} aria-valuenow={rang + 1} aria-valuetext={`Position ${rang + 1} sur ${nb}`}
              onPointerDown={debut} onPointerMove={bouge} onPointerUp={fin} onPointerCancel={fin} onKeyDown={clavier}
            >
              <span className="playlist-rang">{i + 1}</span><span className="playlist-nom">France</span><span className="playlist-poignee" aria-hidden="true">≡</span>
            </li>
          ) : (
            <li key={c} className="playlist-ligne"><span className="playlist-rang">{i + 1}</span><span className="playlist-nom">{nomPays(c)}</span></li>
          ),
        )}
      </ol>
      <button type="button" className="bouton" disabled={!touche} onClick={() => onJouer(rang)}>
        {touche ? 'Je la mets là' : 'Déplace la France'}
      </button>
    </div>
  )
}
