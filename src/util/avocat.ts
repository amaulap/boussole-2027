/**
 * Avocat du diable (cahier §4.2) : après une réponse, l'argument le plus fort du camp opposé.
 * Convention de contenu (documentée dans content/README.md, « Ordre des arguments », et contrôlée à la
 * vérification de phase 4) : dans arguments_pour / arguments_contre, le PREMIER argument est le plus fort.
 * Position 0 ou « je ne sais pas » : un argument de chaque camp (l'écran les affiche dans un ordre aléatoire).
 */
import type { Argument, Question, ValeurPosition } from '../content/schemas'

export interface ArgumentCamp {
  camp: 'pour' | 'contre'
  argument: Argument
}

export function argumentsAvocat(q: Question, position: ValeurPosition | null): ArgumentCamp[] {
  const pour = q.arguments_pour[0]
  const contre = q.arguments_contre[0]
  const res: ArgumentCamp[] = []
  if ((position === null || position <= 0) && pour) res.push({ camp: 'pour', argument: pour })
  if ((position === null || position >= 0) && contre) res.push({ camp: 'contre', argument: contre })
  return res
}
