/**
 * Détecteur de cohérence (cahier §4.2) : questions « en tension » avec une question donnée,
 * dans les deux sens (q.arbitrage_avec ET les questions qui citent q dans leur arbitrage_avec),
 * restreint à celles auxquelles le joueur a déjà répondu (hors « je ne sais pas »).
 * Aucun jugement : on signale seulement l'existence d'un arbitrage.
 */
import type { Question } from '../content/schemas'
import type { Reponse } from '../engine/types'

export function questionsEnTension(q: Question, questions: Question[], reponses: Record<string, Reponse>): Question[] {
  const ids = new Set(q.arbitrage_avec)
  for (const autre of questions) if (autre.arbitrage_avec.includes(q.id)) ids.add(autre.id)
  ids.delete(q.id)
  return questions.filter((x) => ids.has(x.id) && reponses[x.id] !== undefined && reponses[x.id].position !== null)
}
