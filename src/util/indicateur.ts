/** Accès aux valeurs d'un indicateur (aucune valeur n'est calculée ni extrapolée). */
import type { Indicateur } from '../content/schemas'

export type PointSerie = Indicateur['serie'][number]

/** Point d'une période donnée, ou le dernier point de la série si aucune période n'est demandée. */
export function pointDeReference(ind: Indicateur, periode?: string): PointSerie | null {
  if (periode) return ind.serie.find((p) => p.periode === periode) ?? null
  return ind.serie.length > 0 ? ind.serie[ind.serie.length - 1] : null
}
