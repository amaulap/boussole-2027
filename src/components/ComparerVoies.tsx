/**
 * « À toi de choisir » pour les sujets où l'on compare des chemins complets (scénarios d'une même étude) :
 * on en choisit un, les barres montrent ce qu'il demande par rapport aux autres. Ordre tiré au hasard, aucun choix noté.
 */
import { useState } from 'react'
import type { Voies } from '../content/schemas'
import { melanger } from '../util/aleatoire'
import { formatEcart, formatNombre } from '../util/format'
import { insecables } from '../util/lexique'
import { LiensCartes } from './Creuser'
import SourcesDepliables from './SourcesDepliables'
import TexteLexique from './TexteLexique'

export default function ComparerVoies({ v, graine }: { v: Voies; graine: number }) {
  const [choix, setChoix] = useState<string | null>(null)
  const options = melanger(v.options, graine ^ 0x51ed270b)
  const o = v.options.find((x) => x.id === choix)
  // Une seule échelle par grandeur (même unité, même base) : ces barres-là se comparent à l'œil.
  const cle = (c: Voies['criteres'][number]) => `${c.unite}|${c.precision ?? ''}`
  const echelle = (critere: Voies['criteres'][number]) =>
    Math.max(1e-9, ...v.criteres.flatMap((c, k) => (cle(c) === cle(critere) ? [c.aujourdhui ?? 0, ...v.options.map((x) => x.valeurs[k])] : [])))
  return (
    <section className="carte pile" aria-labelledby="voies-titre">
      <h3 id="voies-titre">{insecables(v.titre)}</h3>
      <p><TexteLexique texte={v.intro} /></p>
      <div className="voies" role="group" aria-label="Choisis un chemin">
        {options.map((x) => (
          <button key={x.id} type="button" className="porte" aria-pressed={x.id === choix} onClick={() => setChoix(x.id)}>
            <span>{insecables(x.titre)}</span>
          </button>
        ))}
      </div>
      {o && (
        <div className="pile" aria-live="polite" data-ancre={`voie:${o.id}`}>
          <p><strong>Concrètement :</strong> <TexteLexique key={o.id} texte={o.cadre} /></p>
          {v.criteres.some((c) => c.aujourdhui !== undefined) && (
            <p className="voies-legende petit"><span className="pari-barre" /> Aujourd’hui <span className="pari-barre reel" /> Avec ce chemin</p>
          )}
          <dl className="pari-barres voies-barres">
            {v.criteres.map((c, k) => {
              if (c.a_part) return null
              const valeurs = v.options.map((x) => x.valeurs[k])
              const largeur = (n: number) => `${(n / echelle(c)) * 100}%`
              const signe = valeurs.some((n) => n < 0)
              const ecrire = (n: number) => (signe ? formatEcart(n, '') : formatNombre(n))
              return (
                <div key={c.libelle}>
                  <dt>{c.libelle}{c.precision && <span className="muet petit"> ({c.precision})</span>}</dt>
                  {c.aujourdhui !== undefined && (
                    <dd><span className="pari-barre" style={{ width: largeur(c.aujourdhui) }} /><span>{formatNombre(c.aujourdhui)}</span></dd>
                  )}
                  <dd>{!signe && <span className="pari-barre reel" style={{ width: largeur(o.valeurs[k]) }} />}<strong>{ecrire(o.valeurs[k])} {c.unite}</strong></dd>
                  <dd className="muet petit">D’un chemin à l’autre : de {ecrire(Math.min(...valeurs))} à {ecrire(Math.max(...valeurs))}</dd>
                </div>
              )
            })}
          </dl>
          {v.criteres.some((c) => c.a_part) && (
            <div>
              <p><strong>À part, pour situer</strong> <span className="muet petit">(ces chiffres ne s’ajoutent pas aux précédents)</span></p>
              <ul>
                {v.criteres.map((c, k) => c.a_part && (
                  <li key={c.libelle}>
                    {insecables(`${c.libelle}${c.precision ? ` (${c.precision})` : ''} : `)}
                    {c.aujourdhui !== undefined && `${formatNombre(c.aujourdhui)}\u00a0${c.unite} aujourd’hui, `}
                    <strong>{formatNombre(o.valeurs[k])}{'\u00a0'}{c.unite}</strong> avec ce chemin
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p><strong>Le revers :</strong> <TexteLexique texte={o.revers} /></p>
          <p><strong>L’intérêt :</strong> <TexteLexique texte={o.interet} /></p>
          <LiensCartes ids={o.cartes} titre="Ça te pose question ?" />
        </div>
      )}
      <p className="petit"><strong>À savoir :</strong> <TexteLexique texte={v.limites} /></p>
      <SourcesDepliables ids={v.source_ids} />
    </section>
  )
}
