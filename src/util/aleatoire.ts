/**
 * Hasard reproductible pour l'ordre d'affichage (neutralité structurelle, cahier §1.2).
 *
 * - `nouvelleGraine()` : tire une graine (une fois par visite de question, garder dans un useState).
 * - `melanger(arr, graine)` : renvoie une COPIE mélangée (Fisher-Yates) ; même graine => même ordre,
 *   donc l'ordre reste stable pendant toute la visite (re-rendus compris) et change à la visite suivante.
 */

/** Générateur pseudo-aléatoire mulberry32 (déterministe, suffisant pour un ordre d'affichage). */
export function mulberry32(graine: number): () => number {
  let a = graine >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function melanger<T>(arr: readonly T[], graine: number): T[] {
  const copie = [...arr]
  const alea = mulberry32(graine)
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie
}

/** Graine aléatoire (crypto si disponible). Aucune donnée n'est envoyée nulle part. */
export function nouvelleGraine(): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    return crypto.getRandomValues(new Uint32Array(1))[0]
  }
  return Math.floor(Math.random() * 2 ** 32)
}

/** Lettre d'une proposition anonymisée : 0 -> A, 25 -> Z, 26 -> AA… */
export function lettre(i: number): string {
  let s = ''
  let n = i
  do {
    s = String.fromCharCode(65 + (n % 26)) + s
    n = Math.floor(n / 26) - 1
  } while (n >= 0)
  return s
}
