/**
 * Carte de France des lieux d'un sujet (ex. centrales nucléaires), dessinée sans aucune requête réseau.
 * Forme ET couleur distinguent les statuts. Survol, clic, toucher ou clavier montrent le détail d'un lieu sous la carte.
 */
import { useState } from 'react'
import type { Lieu, Lieux } from '../content/schemas'
import { CONTOUR, HAUTEUR, LARGEUR, projeter } from '../util/contourFrance'
import SourcesDepliables from './SourcesDepliables'
import TexteLexique from './TexteLexique'

const STATUTS = { en_service: 'En service', decide: 'Décidé', etude: 'À l’étude' } as const
type Statut = keyof typeof STATUTS

function Symbole({ statut, nombre }: { statut: Statut; nombre?: number }) {
  return (
    <g className={`lieu-${statut}`}>
      {statut === 'en_service' && <circle r="8.5" />}
      {statut === 'decide' && <rect x="-7" y="-7" width="14" height="14" rx="2" />}
      {statut === 'etude' && <path d="M0-8.5 8.5 0 0 8.5-8.5 0Z" />}
      <text y="3.8" textAnchor="middle">{statut === 'etude' ? '?' : statut === 'decide' ? `+${nombre ?? ''}` : nombre}</text>
    </g>
  )
}

const resume = (l: Lieu) => l.groupes.map((g) => `${g.nombre ? `${g.nombre} ` : ''}${STATUTS[g.statut].toLowerCase()}`).join(', ')

function Detail({ l }: { l: Lieu }) {
  return (
    <>
      {l.groupes.map((g) => (
        <div key={g.statut}>
          <p className="camp">{STATUTS[g.statut]}</p>
          <ul>{g.details.map((d) => <li key={d}><TexteLexique texte={d} /></li>)}</ul>
        </div>
      ))}
    </>
  )
}

export default function CarteLieux({ c }: { c: Lieux }) {
  const [choisi, setChoisi] = useState<string | null>(null)
  const l = c.lieux.find((x) => x.id === choisi)
  const statuts = (Object.keys(STATUTS) as Statut[]).filter((s) => c.lieux.some((x) => x.groupes.some((g) => g.statut === s)))
  return (
    <section className="carte pile" aria-labelledby="lieux-titre">
      <h3 id="lieux-titre">{c.titre}</h3>
      <p><TexteLexique texte={c.intro} /></p>
      <ul className="lieux-legende">
        {statuts.map((s) => (
          <li key={s}><svg viewBox="-10 -10 20 20" width="22" height="22" aria-hidden="true"><Symbole statut={s} nombre={c.legende?.[s]} /></svg>{STATUTS[s]}</li>
        ))}
      </ul>
      <svg className="lieux-carte" viewBox={`-6 -4 ${LARGEUR + 10} ${HAUTEUR + 6}`} role="group" aria-label={c.titre}>
        <path className="lieux-contour" d={CONTOUR} />
        {c.lieux.map((x) => {
          const p = projeter(x.lon, x.lat)
          const [px, py] = [p.x + (x.decalage?.x ?? 0), p.y + (x.decalage?.y ?? 0)]
          return (
            <g
              key={x.id} role="button" tabIndex={0} aria-pressed={x.id === choisi} aria-label={`${x.nom} : ${resume(x)}`}
              className="lieu" transform={`translate(${px.toFixed(1)} ${py.toFixed(1)})`}
              onClick={() => setChoisi(x.id)} onMouseEnter={() => setChoisi(x.id)} onFocus={() => setChoisi(x.id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setChoisi(x.id) } }}
            >
              <circle className="lieu-zone" r="13" />
              {x.groupes.map((g, k) => <g key={g.statut} transform={`translate(${k * 13} ${k * -7})`}><Symbole statut={g.statut} nombre={g.nombre} /></g>)}
            </g>
          )
        })}
      </svg>
      <div className="lieux-detail" aria-live="polite">
        {l ? <><h4>{l.nom}</h4><Detail l={l} /></> : <p className="muet">Touche ou survole un lieu pour voir son détail.</p>}
      </div>
      <details>
        <summary>Voir la liste complète</summary>
        {c.lieux.map((x) => <div key={x.id}><h4>{x.nom}</h4><Detail l={x} /></div>)}
      </details>
      <p className="petit"><strong>À savoir :</strong> <TexteLexique texte={c.limites} /></p>
      <SourcesDepliables ids={c.source_ids} />
    </section>
  )
}
