/**
 * Enveloppe budgétaire (cahier §4.2) : somme des `cout_estime` (min–max) des questions où le joueur
 * est POUR la mesure (position > 0), regroupée par unité (on n'additionne jamais des unités différentes).
 * Comparaison à un indicateur de référence (ordre de grandeur du budget de l'État) venu de /content.
 * Si cet indicateur n'existe pas, l'UI affiche « donnée non disponible ».
 */
import type { Indicateur, Question } from '../content/schemas'
import type { Reponse } from '../engine/types'
import { pointDeReference, type PointSerie } from './indicateur'

/**
 * Rôle (champ `role` de l'indicateur, dans /content) qui désigne la référence du budget de l'État.
 * L'app la retrouve par ce rôle, jamais par un id écrit dans le code : remplacer le contenu factice
 * par le vrai contenu ne demande aucune modification du code. Au plus un indicateur porte ce rôle
 * (vérifié par validateBundle) ; il doit avoir la même unité que les cout_estime.
 */
export const ROLE_REFERENCE_BUDGET = 'reference_budget_etat'

export interface LigneEnveloppe {
  question_id: string
  intitule: string
  min: number
  max: number
  unite: string
  source_ids: string[]
}

export interface TotalEnveloppe {
  unite: string
  min: number
  max: number
  lignes: LigneEnveloppe[]
}

export function calculerEnveloppe(questions: Question[], reponses: Record<string, Reponse>): TotalEnveloppe[] {
  const parUnite = new Map<string, TotalEnveloppe>()
  for (const q of questions) {
    const r = reponses[q.id]
    if (!q.cout_estime || !r || r.position === null || r.position <= 0) continue
    const c = q.cout_estime
    const t = parUnite.get(c.unite) ?? { unite: c.unite, min: 0, max: 0, lignes: [] }
    t.min += c.min
    t.max += c.max
    t.lignes.push({ question_id: q.id, intitule: q.intitule, min: c.min, max: c.max, unite: c.unite, source_ids: c.source_ids })
    parUnite.set(c.unite, t)
  }
  return [...parUnite.values()]
}

export interface ReferenceBudget {
  indicateur: Indicateur
  point: PointSerie
}

/** Référence du budget : l'indicateur d'id `id` si fourni, sinon celui qui porte le rôle ROLE_REFERENCE_BUDGET. */
export function referenceBudget(indicateurs: Map<string, Indicateur>, id?: string): ReferenceBudget | null {
  const indicateur = id !== undefined
    ? indicateurs.get(id)
    : [...indicateurs.values()].find((i) => i.role === ROLE_REFERENCE_BUDGET)
  if (!indicateur) return null
  const point = pointDeReference(indicateur)
  return point ? { indicateur, point } : null
}

const norm = (u: string) => u.toLowerCase().replace(/\s+/g, '')

/** Part (en %) du total dans la référence, seulement si les unités sont identiques ; sinon null. */
export function partDeLaReference(total: TotalEnveloppe, ref: ReferenceBudget): { min: number; max: number } | null {
  if (norm(total.unite) !== norm(ref.indicateur.unite) || ref.point.valeur === 0) return null
  const v = Math.abs(ref.point.valeur)
  return { min: (total.min / v) * 100, max: (total.max / v) * 100 }
}
