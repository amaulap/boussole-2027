/**
 * <GraphIndicateur indicateur={…} />  et  <IndicateurParId id="…" />
 * Carte d'un indicateur de /content : titre, nature (fait / projection + hypothèses), courbe d'évolution,
 * barres de comparaison européenne (avec la France si une valeur de même période existe dans la série),
 * unité, périodes, note méthodologique, sources dépliables, et un tableau des données (alternative textuelle).
 * Aucune valeur n'est calculée ni extrapolée : on affiche la série telle qu'elle est dans le contenu.
 * `IndicateurParId` affiche « donnée non disponible » si l'id est inconnu.
 */
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import type { Indicateur } from '../content/schemas'
import { indicateurParId } from '../content/load'
import { enUnite, formatBarre, formatEcart, formatNombre, formatPeriode, formatValeur } from '../util/format'
import { insecables } from '../util/lexique'
import { nomPays } from '../util/pays'
import EtiquetteNature from './EtiquetteNature'
import SourcesDepliables from './SourcesDepliables'

const AXE = { fill: 'var(--texte-muet)', fontSize: 12 }

interface Barre {
  code: string
  nom: string
  valeur: number
  periode: string
  france: boolean
}

/** Barres de comparaison : pays de comparaisons_ue + France si la série a la même période. */
function barresComparaison(ind: Indicateur): Barre[] {
  const comp = ind.comparaisons_ue ?? []
  if (comp.length === 0) return []
  const barres: Barre[] = comp.map((c) => ({ code: c.pays, nom: `${nomPays(c.pays)} (${formatPeriode(c.periode)})`, valeur: c.valeur, periode: c.periode, france: c.pays === 'FR' }))
  const periodes = new Set(comp.map((c) => c.periode))
  // France : seulement à une période présente dans les comparaisons (jamais de mélange silencieux de périodes).
  const fr = [...ind.serie].reverse().find((p) => periodes.has(p.periode))
  if (fr && !comp.some((c) => c.pays === 'FR')) barres.push({ code: 'FR', nom: `France (${formatPeriode(fr.periode)})`, valeur: fr.valeur, periode: fr.periode, france: true })
  return barres.sort((a, b) => b.valeur - a.valeur)
}

function resumeSerie(ind: Indicateur): string {
  const s = ind.serie
  const premier = s[0]
  const dernier = s[s.length - 1]
  if (s.length === 1) return `${ind.titre} : ${formatValeur(premier.valeur, ind.unite)} en ${formatPeriode(premier.periode)}.`
  return `${ind.titre} : de ${formatValeur(premier.valeur, ind.unite)} en ${formatPeriode(premier.periode)} à ${formatValeur(dernier.valeur, ind.unite)} en ${formatPeriode(dernier.periode)} (${s.length} points).`
}

/** Une série n'est une évolution que si chaque point porte une année ; sinon ce sont des catégories (« Gaz », « Charbon »…). */
const estChronologique = (ind: Indicateur) => ind.serie.every((p) => /\b(19|20)\d{2}\b/.test(p.periode))

/** Des années trop inégalement espacées (1921, 1999, 2006…) : l'axe suit alors le temps réel, sinon la pente ment. */
function anneesInegales(ind: Indicateur): boolean {
  if (!ind.serie.every((p) => /^\d{4}$/.test(p.periode))) return false
  const ecarts = ind.serie.slice(1).map((p, i) => Number(p.periode) - Number(ind.serie[i].periode))
  return new Set(ecarts).size > 1
}

/** Des catégories se comparent avec des barres : une courbe laisserait croire que l'une suit l'autre. */
function Categories({ ind }: { ind: Indicateur }) {
  const max = Math.max(...ind.serie.map((p) => Math.abs(p.valeur)))
  return (
    <dl className="pari-barres">
      {ind.serie.map((p) => (
        <div key={p.periode}>
          <dt>{insecables(p.periode)}</dt>
          <dd>
            <span className="pari-barre reel" style={{ width: `${max === 0 ? 0 : (Math.abs(p.valeur) / max) * 100}%` }} />
            <strong>{formatBarre(p.valeur, max)}</strong>
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Deux dates ne font pas une tendance : on écrit les deux valeurs et l'écart, sans courbe. */
function DeuxValeurs({ ind }: { ind: Indicateur }) {
  const [a, b] = ind.serie
  return (
    <div>
      <dl className="deux-valeurs">
        {[a, b].map((p) => (
          <div key={p.periode}><dt className="muet">{formatPeriode(p.periode)}</dt><dd><strong>{formatValeur(p.valeur, ind.unite)}</strong></dd></div>
        ))}
      </dl>
      <p className="muet">Écart : {formatEcart(Number((b.valeur - a.valeur).toPrecision(12)), ind.unite)}</p>
    </div>
  )
}

export default function GraphIndicateur({ indicateur: ind }: { indicateur: Indicateur }) {
  const barres = barresComparaison(ind)
  const sourcesComp = [...new Set((ind.comparaisons_ue ?? []).map((c) => c.source_id))]
  const titreId = `ind-${ind.id}`
  const inegales = anneesInegales(ind)
  const points: { periode: string | number; valeur: number }[] = inegales ? ind.serie.map((p) => ({ ...p, periode: Number(p.periode) })) : ind.serie
  return (
    <article className="carte indicateur" data-ancre={`indicateur:${ind.id}`} aria-labelledby={titreId}>
      <header className="indicateur-entete">
        <h3 id={titreId}>{insecables(ind.titre)}</h3>
        <EtiquetteNature nature={ind.nature} />
        {ind.factice && <span className="tag-factice">FACTICE</span>}
      </header>
      <p className="muet">Unité : {ind.unite}</p>
      {ind.nature === 'projection' && ind.hypotheses && (
        <p className="hypotheses"><strong>Hypothèses de la projection :</strong> {ind.hypotheses}</p>
      )}

      {ind.serie.length === 2 ? <DeuxValeurs ind={ind} /> : ind.serie.length > 2 && !estChronologique(ind) ? <Categories ind={ind} /> : ind.serie.length > 2 ? (
        <figure className="graphe">
          <div role="img" aria-label={`Graphique d’évolution. ${resumeSerie(ind)}`}>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={points} margin={{ top: 8, right: 12, bottom: 4, left: 0 }} accessibilityLayer={false}>
                <CartesianGrid stroke="var(--graphe-grille)" vertical={false} />
                <XAxis dataKey="periode" type={inegales ? 'number' : 'category'} domain={inegales ? ['dataMin', 'dataMax'] : undefined} tickFormatter={(p: string | number) => formatPeriode(String(p), true)} tick={AXE} stroke="var(--graphe-axe)" />
                <YAxis tick={AXE} stroke="var(--graphe-axe)" width={56} tickFormatter={(v: number) => formatNombre(v)} />
                <Tooltip formatter={(v) => [formatValeur(Number(v), ind.unite), ind.titre]} />
                <Line type="monotone" dataKey="valeur" stroke="var(--graphe-serie)" strokeWidth={2} dot={{ r: 4, fill: 'var(--graphe-serie)' }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <figcaption className="muet">Évolution, {enUnite(ind.unite)}.</figcaption>
        </figure>
      ) : (
        <p className="valeur-unique">{resumeSerie(ind)}</p>
      )}

      {barres.length > 0 && (
        <figure className="graphe">
          <div role="img" aria-label={`Comparaison européenne. ${barres.map((b) => `${b.nom} : ${formatValeur(b.valeur, ind.unite)}`).join(' ; ')}.`}>
            <ResponsiveContainer width="100%" height={40 + barres.length * 34}>
              <BarChart data={barres} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 0 }} accessibilityLayer={false}>
                <CartesianGrid stroke="var(--graphe-grille)" horizontal={false} />
                <XAxis type="number" tick={AXE} stroke="var(--graphe-axe)" tickFormatter={(v: number) => formatNombre(v)} />
                <YAxis type="category" dataKey="nom" tick={AXE} stroke="var(--graphe-axe)" width={130} />
                <Tooltip formatter={(v) => [formatValeur(Number(v), ind.unite), 'Valeur']} />
                <Bar dataKey="valeur" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                  {barres.map((b) => (
                    <Cell key={b.code} fill={b.france ? 'var(--graphe-france)' : 'var(--graphe-serie-clair)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <figcaption className="muet">
            Comparaison européenne, {enUnite(ind.unite)}.{' '}
            {barres.some((b) => b.france)
              ? 'La barre la plus contrastée (la plus foncée en mode clair, la plus claire en mode sombre) est la France.'
              : 'Valeur de la France non disponible pour la même période.'}
          </figcaption>
        </figure>
      )}

      <details className="donnees-tableau">
        <summary>Voir les données en tableau</summary>
        <table>
          <caption className="sr-only">{ind.titre} ({ind.unite})</caption>
          <thead>
            <tr><th scope="col">{estChronologique(ind) ? 'Période' : 'Catégorie'}</th><th scope="col">Valeur ({ind.unite})</th></tr>
          </thead>
          <tbody>
            {ind.serie.map((p) => (
              <tr key={p.periode}><td>{formatPeriode(p.periode)}</td><td>{formatNombre(p.valeur)}</td></tr>
            ))}
          </tbody>
        </table>
        {barres.length > 0 && (
          <table>
            <caption>Comparaison européenne</caption>
            <thead>
              <tr><th scope="col">Pays</th><th scope="col">Valeur ({ind.unite})</th></tr>
            </thead>
            <tbody>
              {barres.map((b) => (
                <tr key={b.code}><td>{b.nom}</td><td>{formatNombre(b.valeur)}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </details>

      <p className="note-methodo"><strong>Note méthodologique :</strong> {insecables(ind.note_methodo)}</p>
      <SourcesDepliables ids={ind.source_ids} />
      {sourcesComp.length > 0 && <SourcesDepliables ids={sourcesComp} libelle="Sources des comparaisons européennes" />}
    </article>
  )
}

export function IndicateurParId({ id }: { id: string }) {
  const ind = indicateurParId.get(id)
  if (!ind) {
    return (
      <article className="carte indicateur indicateur-absent">
        <p>Donnée non disponible (indicateur « {id} » absent du contenu).</p>
      </article>
    )
  }
  return <GraphIndicateur indicateur={ind} />
}
