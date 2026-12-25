/**
 * Étape « Tes paris » : le joueur devine, PUIS le schéma donne la réponse avec une phrase qui l'explique.
 * Le premier pari est obligatoire ; les suivants apparaissent un par un et sont facultatifs.
 * `verrouille` : l'étape suivante montre les chiffres, les paris non joués affichent donc leur réponse.
 */
import { useEffect, useRef, useState } from 'react'
import type { Indicateur, Pari, ParcoursInteractif, Question } from '../content/schemas'
import { indicateurParId } from '../content/load'
import { store, useEtat } from '../state/store'
import { enUnite, formatBarre, formatEcart, formatNombre, formatPeriode, formatValeur } from '../util/format'
import { classement, clePari, partiesCourbe } from '../util/paris'
import { nomPays } from '../util/pays'
import ClassementAGlisser from './ClassementAGlisser'
import { LiensCartes } from './Creuser'
import CourbeADessiner from './CourbeADessiner'
import EtiquetteNature from './EtiquetteNature'
import GraphIndicateur from './GraphIndicateur'
import TexteLexique from './TexteLexique'

export default function Paris({ q, parcours, verrouille }: { q: Question; parcours: ParcoursInteractif; verrouille: boolean }) {
  const etat = useEtat()
  const joues = parcours.paris.map((p) => etat.paris[clePari(q.id, p.id)])
  const premierNonJoue = joues.findIndex((x) => !x)
  const visibles = verrouille || premierNonJoue === -1 ? parcours.paris : parcours.paris.slice(0, premierNonJoue + 1)
  return (
    <div className="pile">
      {visibles.map((p, i) => {
        const ind = indicateurParId.get(p.indicateur_id)
        if (!ind) return <p key={p.id} className="alerte">Donnée non disponible.</p>
        return (
          <article key={p.id} className="carte pari" data-ancre={`pari:${p.id}`}>
            <p className="camp">{i === 0 ? 'Ton pari' : `Pari bonus ${i} sur ${parcours.paris.length - 1} · facultatif`}</p>
            <h3><TexteLexique texte={p.enonce} /></h3>
            <UnPari q={q} pari={p} ind={ind} valeurs={joues[i]} montrer={verrouille} />
          </article>
        )
      })}
    </div>
  )
}

function UnPari({ q, pari, ind, valeurs, montrer }: { q: Question; pari: Pari; ind: Indicateur; valeurs?: number[]; montrer: boolean }) {
  const resultat = useRef<HTMLDivElement>(null)
  const [vientDeJouer, setVientDeJouer] = useState(false)
  useEffect(() => {
    if (vientDeJouer) resultat.current?.focus()
  }, [vientDeJouer])
  const jouer = (v: number[]) => {
    store.parier(q.id, pari.id, v)
    if (pari.type === 'curseur') {
      const reel = ind.serie.find((x) => x.periode === pari.periode)
      if (reel) store.estimer({ question_id: q.id, indicateur_id: ind.id, valeur_devinee: v[0], valeur_reelle: reel.valeur })
    }
    setVientDeJouer(true)
  }
  const revele = valeurs !== undefined || montrer
  return (
    <>
      {pari.type === 'curseur' && (revele ? <ReponseCurseur pari={pari} ind={ind} devine={valeurs?.[0]} /> : <JeuCurseur pari={pari} ind={ind} onJouer={jouer} />)}
      {pari.type === 'courbe' && <CourbeADessiner pari={pari} unite={ind.unite} {...partiesCourbe(ind, pari)} devine={valeurs} revele={revele} onJouer={jouer} />}
      {pari.type === 'classement' && <Classement pari={pari} ind={ind} devine={valeurs?.[0]} revele={revele} onJouer={jouer} />}
      {revele && (
        <div ref={resultat} tabIndex={-1} className="pari-lecon">
          <p><strong>Ce que ça veut dire :</strong> <TexteLexique texte={pari.lecon} /></p>
          <LiensCartes ids={pari.cartes} />
          <details>
            <summary>Le graphique complet et les sources</summary>
            <GraphIndicateur indicateur={ind} />
          </details>
        </div>
      )}
    </>
  )
}

type PariCurseur = Extract<Pari, { type: 'curseur' }>

function JeuCurseur({ pari, ind, onJouer }: { pari: PariCurseur; ind: Indicateur; onJouer: (v: number[]) => void }) {
  const [v, setV] = useState(Math.round((pari.min + pari.max) / 2 / pari.pas) * pari.pas)
  return (
    <div>
      <output className="pari-valeur">{formatValeur(v, ind.unite)}</output>
      <input
        type="range" min={pari.min} max={pari.max} step={pari.pas} value={v}
        aria-label={pari.enonce} aria-valuetext={formatValeur(v, ind.unite)}
        onChange={(e) => setV(Number(e.target.value))}
      />
      <div className="pari-bornes muet petit"><span>{formatNombre(pari.min)}</span><span>{formatNombre(pari.max)}</span></div>
      <button type="button" className="bouton" onClick={() => onJouer([v])}>Je parie</button>
    </div>
  )
}

function ReponseCurseur({ pari, ind, devine }: { pari: PariCurseur; ind: Indicateur; devine?: number }) {
  const reel = ind.serie.find((x) => x.periode === pari.periode)
  if (!reel) return <p className="alerte">Donnée non disponible.</p>
  const largeur = (v: number) => `${((v - pari.min) / (pari.max - pari.min)) * 100}%`
  const lignes = [...(devine === undefined ? [] : [{ nom: 'Ton pari', v: devine, reel: false }]), { nom: `Réalité (${formatPeriode(reel.periode)})`, v: reel.valeur, reel: true }]
  const ecart = devine === undefined ? null : Math.abs(devine - reel.valeur) / (pari.max - pari.min)
  return (
    <div>
      {ecart !== null && (
        <p className="pari-verdict">
          {ecart <= 0.03 ? 'En plein dans le mille !' : ecart <= 0.12 ? 'Pas loin !' : 'Surprise !'}{' '}
          <span className="muet">Écart : {formatEcart(devine! - reel.valeur, ind.unite)}</span>
        </p>
      )}
      <dl className="pari-barres">
        {lignes.map((l) => (
          <div key={l.nom} data-prive={l.reel ? undefined : true}>
            <dt>{l.nom}</dt>
            <dd>
              <span className={l.reel ? 'pari-barre reel' : 'pari-barre'} style={{ width: largeur(l.v) }} />
              <strong>{formatValeur(l.v, ind.unite)}</strong>
            </dd>
          </div>
        ))}
      </dl>
      <EtiquetteNature nature={ind.nature} />
    </div>
  )
}

/** Le joueur choisit le rang de la France parmi les pays, donnés du plus haut au plus bas sans leurs valeurs. */
function Classement({ pari, ind, devine, revele, onJouer }: {
  pari: Extract<Pari, { type: 'classement' }>; ind: Indicateur; devine?: number; revele: boolean; onJouer: (v: number[]) => void
}) {
  const rangs = classement(ind, pari.periode)
  if (!revele) {
    return <ClassementAGlisser autres={rangs.filter((r) => r.pays !== 'FR').map((r) => r.pays)} onJouer={(r) => onJouer([r])} />
  }
  const vrai = rangs.findIndex((r) => r.pays === 'FR')
  const max = Math.max(...rangs.map((r) => Math.abs(r.valeur)))
  return (
    <div>
      {devine !== undefined && (
        <p className="pari-verdict">
          {devine === vrai ? 'Exactement !' : `Tu l’avais mise en position ${devine + 1}, elle est en position ${vrai + 1}.`}
        </p>
      )}
      <dl className="pari-barres">
        {rangs.map((r) => (
          <div key={r.pays}>
            <dt>{nomPays(r.pays)}</dt>
            <dd>
              <span className={r.pays === 'FR' ? 'pari-barre reel' : 'pari-barre'} style={{ width: `${(Math.abs(r.valeur) / max) * 100}%` }} />
              <strong>{formatBarre(r.valeur, max)}</strong>
            </dd>
          </div>
        ))}
      </dl>
      <p className="muet petit">{ind.titre}{ind.titre.includes(ind.unite) ? '' : `, ${enUnite(ind.unite)}`}, {formatPeriode(pari.periode)}.</p>
    </div>
  )
}
