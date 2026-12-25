/** Libellés d'interface partagés (texte uniquement, aucun chiffre). */
import type { ValeurPosition } from '../content/schemas'

export const LIBELLES_POSITION: Record<ValeurPosition, string> = {
  [-2]: 'Fortement contre',
  [-1]: 'Plutôt contre',
  0: 'Partagé·e / neutre',
  1: 'Plutôt pour',
  2: 'Fortement pour',
}
export const VALEURS_POSITION: ValeurPosition[] = [-2, -1, 0, 1, 2]

export const LIBELLES_IMPORTANCE: Record<0 | 1 | 2 | 3, string> = {
  0: 'Pas importante pour moi',
  1: 'Un peu importante',
  2: 'Importante',
  3: 'Très importante',
}
export const VALEURS_IMPORTANCE: Array<0 | 1 | 2 | 3> = [0, 1, 2, 3]

export function libellePosition(p: ValeurPosition | null): string {
  return p === null ? 'Je ne sais pas' : LIBELLES_POSITION[p]
}

export const LIBELLES_CONSENSUS = {
  fort: 'Consensus fort',
  partiel: 'Consensus partiel',
  divise: 'Experts divisés',
  non_applicable: 'Une question de choix, pas de science',
} as const

export const LIBELLES_NATURE = {
  fait: { court: 'Fait', long: 'Fait : mesuré et sourcé.' },
  projection: { court: 'Projection', long: 'Projection : prévision d’un organisme, qui dépend de ses hypothèses.' },
  valeur: { court: 'Valeur', long: 'Valeur : choix moral ou politique, sans bonne réponse.' },
} as const

/** Importance en version courte, pour les phrases du journal (« importance faible »…). */
export const LIBELLES_IMPORTANCE_COURT: Record<0 | 1 | 2 | 3, string> = {
  0: 'aucune',
  1: 'faible',
  2: 'moyenne',
  3: 'forte',
}

/**
 * Déclencheurs d'un changement d'avis, tels que passés à `store.repondre(r, declencheur)`.
 * QuestionFlow les propose tous (choix facultatif) quand le joueur modifie une réponse ;
 * « Autre raison » enregistre le texte libre saisi par le joueur.
 */
export const LIBELLES_DECLENCHEUR: Record<string, string> = {
  avocat_du_diable: 'Avocat du diable (argument contraire)',
  coherence: 'Détecteur de cohérence',
  estimation: 'Mini-jeu d’estimation',
  indicateurs: 'Tableau de bord des indicateurs',
  arguments: 'Lecture des arguments',
  propositions: 'Lecture des propositions',
}

export function libelleDeclencheur(d: string | undefined): string {
  if (!d || !d.trim()) return 'non précisé'
  return LIBELLES_DECLENCHEUR[d] ?? d
}
