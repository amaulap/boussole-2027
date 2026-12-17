/**
 * Phrase en clair du test de bascule (cahier des charges §5.1).
 * Partagée par l'écran Résultats et ses tests ; la page Méthode décrit la même règle.
 *
 * Règle : la phrase n'annonce JAMAIS une plage de poids plus large que celle où la bascule est vraie.
 * Les seuils sont arrondis vers l'intérieur de la plage (ex. seuil 34,2 % → « plus de 35 % »), et si le
 * nouveau premier ne reste en tête que jusqu'à une autre borne (`limite`), la phrase donne les deux bornes.
 */
import type { Bascule } from '../engine/types'

const EPS = 1e-9

/** Plage de poids (en %) annoncée par la phrase. `min`/`max` exclus sauf mention contraire. */
export interface PlageAnnoncee {
  min: number
  max: number
  minInclus: boolean
  maxInclus: boolean
}

// `+ 0` : évite d'afficher « -0 ».
const arrondiHaut = (x: number, dec: number) => Math.ceil(x * 10 ** dec - EPS) / 10 ** dec + 0
const arrondiBas = (x: number, dec: number) => Math.floor(x * 10 ** dec + EPS) / 10 ** dec + 0

/**
 * Plage annoncée par phraseBascule, en pourcentage ; null si aucune bascule
 * ou si la bascule n'a lieu qu'en un point trop précis pour être annoncé.
 */
export function plageBascule(b: Bascule): PlageAnnoncee | null {
  if (b.seuil === null || b.sens === null || b.nouveau_premier === null) return null
  const s = b.seuil * 100
  const l = b.limite === null || b.limite === undefined ? null : b.limite * 100
  if (l === null) {
    if (b.sens === 'hausse') {
      const lo = arrondiHaut(s, 0)
      return lo >= 100 ? { min: 100, max: 100, minInclus: true, maxInclus: true } : { min: lo, max: 100, minInclus: false, maxInclus: true }
    }
    const hi = arrondiBas(s, 0)
    return hi <= 0 ? { min: 0, max: 0, minInclus: true, maxInclus: true } : { min: 0, max: hi, minInclus: true, maxInclus: false }
  }
  // Plage bornée des deux côtés : strictement entre les deux bornes, arrondies vers l'intérieur.
  const [bas, haut] = b.sens === 'hausse' ? [s, l] : [l, s]
  for (const dec of [0, 1, 2]) {
    const lo = arrondiHaut(bas, dec)
    const hi = arrondiBas(haut, dec)
    if (lo < hi) return { min: lo, max: hi, minInclus: false, maxInclus: false }
  }
  return null
}

const pctFr = (x: number) => `${x.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} %`

/** Phrase de bascule, vraie sur toute la plage qu'elle annonce. */
export function phraseBascule(b: Bascule, nomTheme: string, nomDe: (id: string) => string): string {
  const theme = `le thème « ${nomTheme} »`
  if (b.seuil === null || b.sens === null || b.nouveau_premier === null) {
    return `« ${nomTheme} » : aucun poids de ce thème ne change le premier du classement.`
  }
  const nouveau = nomDe(b.nouveau_premier)
  const premier = nomDe(b.premier_actuel)
  const plage = plageBascule(b)
  if (plage === null) {
    return `« ${nomTheme} » : ${nouveau} ne rejoint ${premier} en tête qu’à un poids très précis (environ ${pctFr(Math.round(b.seuil * 1000) / 10)}) ; en pratique, ce poids ne change pas le premier.`
  }
  let cond: string
  if (plage.min === plage.max) cond = `compte pour ${pctFr(plage.min)}`
  else if (plage.maxInclus && plage.max === 100) cond = `compte pour plus de ${pctFr(plage.min)}`
  else if (plage.minInclus && plage.min === 0) cond = `compte pour moins de ${pctFr(plage.max)}`
  else cond = `compte pour plus de ${pctFr(plage.min)} et moins de ${pctFr(plage.max)}`
  return `Si ${theme} ${cond}, ${nouveau} passe devant ${premier}.`
}
