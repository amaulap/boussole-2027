/** Calculs des paris et du simulateur : uniquement de l'arithmétique sur les valeurs du contenu. */
import type { Indicateur, Pari, Simulateur } from '../content/schemas'

export const clePari = (question_id: string, pari_id: string) => `${question_id}:${pari_id}`

export interface Rang { pays: string; valeur: number }

/** Classement décroissant de l'indicateur à la période donnée, France comprise. */
export function classement(ind: Indicateur, periode: string): Rang[] {
  const fr = ind.serie.find((p) => p.periode === periode)
  const autres = (ind.comparaisons_ue ?? []).filter((c) => c.periode === periode && c.pays !== 'FR')
  return [...autres.map((c) => ({ pays: c.pays, valeur: c.valeur })), ...(fr ? [{ pays: 'FR', valeur: fr.valeur }] : [])]
    .sort((a, b) => b.valeur - a.valeur)
}

export interface PointCourbe { periode: string; valeur: number }

/** Partie visible et partie cachée de la série d'un pari « courbe » (signe inversé si demandé). */
export function partiesCourbe(ind: Indicateur, pari: Extract<Pari, { type: 'courbe' }>): { visible: PointCourbe[]; cache: PointCourbe[] } {
  const serie = ind.serie.map((p) => ({ periode: p.periode, valeur: pari.inverser ? -p.valeur : p.valeur }))
  const k = serie.findIndex((p) => p.periode === pari.cache_apres) + 1
  // On ne montre qu'un passé à peine plus long que la suite : sinon la zone à dessiner est trop étroite pour un doigt.
  const cache = serie.slice(k)
  return { visible: serie.slice(Math.max(0, k - cache.length - 2), k), cache }
}

/** Effort annuel, en milliards, pour passer du déficit de la période à l'objectif (arrondi au milliard). */
export function effortNecessaire(solde: number, s: Pick<Simulateur, 'objectif' | 'deficit_mds'>): number {
  return Math.round(((-solde - s.objectif) * s.deficit_mds) / -solde)
}

export interface BilanMesures { min: number; max: number; etat: 'manque' | 'incertain' | 'atteint' }

/** Total des mesures choisies : « atteint » seulement si même les estimations basses suffisent. */
export function bilanMesures(mesures: Pick<Simulateur['mesures'][number], 'min' | 'max'>[], cible: number): BilanMesures {
  const somme = (k: 'min' | 'max') => Math.round(mesures.reduce((t, m) => t + m[k], 0) * 10) / 10
  const min = somme('min'), max = somme('max')
  return { min, max, etat: min >= cible ? 'atteint' : max >= cible ? 'incertain' : 'manque' }
}

/** Position du doigt sur la courbe à dessiner : `i` en périodes (0 = première période cachée), `v` en valeur. */
export interface PositionTrace { i: number; v: number }

/**
 * Met à jour le tracé quand le doigt va de `de` à `a`. Chaque période prend la valeur que le trait avait
 * EXACTEMENT à sa verticale (interpolée entre deux positions), et non celle du doigt une fois la période dépassée :
 * sinon tout le tracé se décale d'une demi-période. `ecarts` garde, pour le geste en cours, la distance à la
 * verticale de la valeur retenue ; une position plus proche la remplace.
 */
export function tracer(
  trace: (number | null)[], ecarts: number[], de: PositionTrace | null, a: PositionTrace,
): { trace: (number | null)[]; ecarts: number[] } {
  const valeurs = [...trace], dist = [...ecarts]
  const arrondi = (v: number) => Math.round(v * 10) / 10
  valeurs.forEach((_, j) => {
    if (de && de.i !== a.i && (de.i - j) * (a.i - j) <= 0) {
      valeurs[j] = arrondi(de.v + ((a.v - de.v) * (j - de.i)) / (a.i - de.i))
      dist[j] = 0
    } else if (Math.abs(a.i - j) <= 0.5 && Math.abs(a.i - j) <= (dist[j] ?? Infinity)) {
      valeurs[j] = arrondi(a.v)
      dist[j] = Math.abs(a.i - j)
    }
  })
  return { trace: valeurs, ecarts: dist }
}

/** Pas « rond » (1, 2 ou 5 fois une puissance de dix) qui donne environ cinq graduations. */
export function pasRond(etendue: number): number {
  const brut = etendue / 5, base = 10 ** Math.floor(Math.log10(brut)), m = brut / base
  return base * (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10)
}
