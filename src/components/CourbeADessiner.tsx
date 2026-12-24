/**
 * Pari « dessine la suite » : le début de la courbe est affiché, le joueur trace la fin au doigt ou à la souris,
 * puis la vraie courbe apparaît par-dessus. Au clavier : un curseur par période, dans le bloc dépliable.
 */
import { useRef, useState, type PointerEvent } from 'react'
import type { Pari } from '../content/schemas'
import { formatNombre, formatPeriode } from '../util/format'
import { pasRond, tracer, type PointCourbe, type PositionTrace } from '../util/paris'

const L = 340, H = 220, D = 10, HT = 12, B = 24

interface Props {
  pari: Extract<Pari, { type: 'courbe' }>
  unite: string
  visible: PointCourbe[]
  cache: PointCourbe[]
  devine?: number[]
  revele: boolean
  onJouer: (v: number[]) => void
}

export default function CourbeADessiner({ pari, unite, visible, cache, devine, revele, onJouer }: Props) {
  const [trace, setTrace] = useState<(number | null)[]>(() => cache.map(() => null))
  /** Période sous le doigt, affichée en clair pendant le tracé. */
  const [survol, setSurvol] = useState<number | null>(null)
  const geste = useRef<{ trace: (number | null)[]; ecarts: number[]; de: PositionTrace | null }>({ trace, ecarts: [], de: null })
  const svg = useRef<SVGSVGElement>(null)
  const n = visible.length + cache.length
  const pas = pasRond(pari.max - pari.min)
  const graduations = Array.from({ length: Math.floor((pari.max - pari.min) / pas + 1e-6) + 1 }, (_, i) => Number((pari.min + i * pas).toPrecision(12)))
  const G = 12 + 6 * Math.max(3, ...graduations.map((g) => formatNombre(g).length))
  /** Précision de lecture du tracé : inutile d'afficher des décimales que le doigt ne peut pas viser. */
  const finesse = pas / 20
  const lire = (v: number) => formatNombre(Number((Math.round(v / finesse) * finesse).toPrecision(12)))
  const x = (i: number) => G + (i / (n - 1)) * (L - G - D)
  const y = (v: number) => HT + ((pari.max - v) / (pari.max - pari.min)) * (H - HT - B)
  const complet = trace.every((v) => v !== null)
  const depart = visible[visible.length - 1]

  const dessiner = (e: PointerEvent<SVGSVGElement>) => {
    const r = svg.current?.getBoundingClientRect()
    if (!r || r.width === 0) return
    const px = ((e.clientX - r.left) / r.width) * L
    const py = ((e.clientY - r.top) / r.height) * H
    const i = Math.min(cache.length - 1, ((px - G) / (L - G - D)) * (n - 1) - visible.length)
    if (i < -1.5) { geste.current.de = null; return }
    const brut = pari.max - ((py - HT) / (H - HT - B)) * (pari.max - pari.min)
    const a = { i, v: Math.min(pari.max, Math.max(pari.min, brut)) }
    const suite = tracer(geste.current.trace, geste.current.ecarts, geste.current.de, a)
    geste.current = { ...suite, de: a }
    setTrace(suite.trace)
    setSurvol(Math.max(0, Math.round(i)))
  }

  const chemin = (pts: Array<[number, number]>) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join(' ')
  const joueur = revele ? devine : trace
  const ptsJoueur = (joueur ?? []).flatMap((v, i): Array<[number, number]> => (v === null ? [] : [[x(visible.length + i), y(v)]]))
  // Une année de plus au milieu de la zone à tracer, quand il y a la place : sans elle, on vise au hasard.
  const milieu = visible.length - 1 + Math.round(cache.length / 2)
  const reperesAxe = [0, visible.length - 1, ...(cache.length >= 6 ? [milieu] : []), n - 1]
  const premier = formatPeriode(cache[0].periode), fin = formatPeriode(cache[cache.length - 1].periode)

  return (
    <div>
      {!revele && <p className="muet">Trace la suite avec ton doigt dans la zone grisée, sur toute la largeur.</p>}
      <svg
        ref={svg} viewBox={`0 0 ${L} ${H}`} className={revele ? 'courbe' : 'courbe courbe-active'} role="img"
        aria-label={`${pari.libelle}, en ${unite}. ${formatPeriode(depart.periode)} : ${formatNombre(depart.valeur)}.${revele ? ` ${cache.map((p) => `${formatPeriode(p.periode)} : ${formatNombre(p.valeur)}`).join(' ; ')}.` : ` La suite, de ${premier} à ${fin}, est cachée.`}`}
        onPointerDown={revele ? undefined : (e) => { e.currentTarget.setPointerCapture?.(e.pointerId); geste.current = { trace, ecarts: [], de: null }; dessiner(e) }}
        onPointerMove={revele ? undefined : (e) => { if (e.buttons > 0) dessiner(e) }}
      >
        {!revele && <rect x={x(visible.length - 1)} y={HT} width={L - D - x(visible.length - 1)} height={H - HT - B} className="courbe-zone" />}
        {graduations.map((g) => (
          <g key={g}>
            <line x1={G} x2={L - D} y1={y(g)} y2={y(g)} className="courbe-grille" />
            <text x={G - 5} y={y(g) + 4} textAnchor="end">{formatNombre(g)}</text>
          </g>
        ))}
        {pari.repere && (
          <line x1={G} x2={L - D} y1={y(pari.repere.valeur)} y2={y(pari.repere.valeur)} className="courbe-repere" />
        )}
        {cache.map((p, i) => <line key={p.periode} x1={x(visible.length + i)} x2={x(visible.length + i)} y1={HT} y2={H - B} className={i === survol && !revele ? 'courbe-annee active' : 'courbe-annee'} />)}
        {reperesAxe.map((i) => (
          <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}>{formatPeriode([...visible, ...cache][i].periode, true)}</text>
        ))}
        <path d={chemin(visible.map((p, i) => [x(i), y(p.valeur)]))} className="courbe-reelle" />
        {ptsJoueur.length > 0 && <path d={chemin([[x(visible.length - 1), y(depart.valeur)], ...ptsJoueur])} className="courbe-joueur" />}
        {!revele && ptsJoueur.map(([a, b]) => <circle key={a} cx={a} cy={b} r={3.5} className="courbe-point" />)}
        {revele && <path d={chemin([depart, ...cache].map((p, i) => [x(visible.length - 1 + i), y(p.valeur)]))} className="courbe-reelle" />}
      </svg>
      {!revele && (
        <p className="courbe-lecture" aria-hidden="true">
          {survol === null || trace[survol] == null ? 'Une ligne verticale par date' : `${formatPeriode(cache[survol].periode)} : ${lire(trace[survol])}`}
        </p>
      )}
      <p className="muet petit">
        {pari.libelle}, en {unite}.{pari.min > 0 && ` L’axe commence à ${formatNombre(pari.min)}, pas à zéro : les écarts paraissent plus grands.`}{pari.repere && ` Ligne fine : ${pari.repere.libelle}.`}{revele && devine && ' Trait plein : la réalité. Pointillés : ton tracé.'}
      </p>
      {!revele && (
        <>
          <details>
            <summary>Répondre avec des curseurs</summary>
            {cache.map((p, i) => (
              <label key={p.periode} className="courbe-curseur">
                {formatPeriode(p.periode)} : {trace[i] === null ? '…' : lire(trace[i])}
                <input
                  type="range" min={pari.min} max={pari.max} step={finesse} value={trace[i] ?? depart.valeur}
                  onChange={(e) => { const v = Number(e.target.value); setTrace((t) => t.map((a, j) => (j === i ? v : a))) }}
                />
              </label>
            ))}
          </details>
          <div className="rangee-boutons">
            <button type="button" className="bouton" disabled={!complet} onClick={() => onJouer(trace.map((v) => v ?? depart.valeur))}>
              {complet ? 'Voir la vraie courbe' : 'Trace jusqu’au bout'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
