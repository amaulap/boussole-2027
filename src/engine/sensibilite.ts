/**
 * Analyse de sensibilité (cahier des charges §5.1) : pour chaque thème, à partir de quel poids
 * le premier du classement change-t-il ?
 *
 * Méthode (exacte, sans balayage) : on fait varier le poids w du thème T dans [0, 1], les autres
 * poids restant fixes. Pour chaque candidat c, seules les questions où c est positionné comptent :
 *   score_c(w) = (a + b·w) / (c0 + d·w)
 *   a  = Σ accord × importance × poids_theme   (questions hors T)
 *   c0 = Σ importance × poids_theme            (questions hors T)
 *   b  = Σ accord × importance                 (questions de T)
 *   d  = Σ importance                          (questions de T)
 * (score null si c0 + d·w = 0, exactement comme dans computeScores.)
 *
 * Le premier ne peut changer qu'en un point où le score d'un rival devient égal à celui du premier
 * en place (on calcule donc les croisements de toutes les paires de candidats i, j) :
 * (a_j + b_j w)(c0_i + d_i w) = (a_i + b_i w)(c0_j + d_j w), équation du second degré en w résolue analytiquement, ou en w = 0 (un score peut y devenir null). Entre deux de ces points,
 * le premier est constant. On évalue donc le premier en chaque point et au milieu de chaque
 * intervalle, en partant du poids actuel, vers le haut et vers le bas, avec la MÊME règle de
 * départage que `classer` (score, puis couverture, puis identifiant).
 *
 * Définitions :
 * - sens 'hausse' : seuil = plus petit w ≥ poids actuel au-delà duquel (ou à partir duquel)
 *   le premier n'est plus P0 ;
 * - sens 'baisse' : seuil = plus grand w ≤ poids actuel en deçà duquel (ou à partir duquel)
 *   le premier n'est plus P0 ;
 * - un poids où plus aucun candidat n'a de score (tous null) ne compte pas comme une bascule ;
 * - computeBascules renvoie, par thème, la bascule la PLUS PROCHE du poids actuel
 *   (à distance égale : 'hausse'). Aucune bascule possible → seuil, sens et nouveau_premier null ;
 * - `limite` : le nouveau premier ne reste pas forcément en tête jusqu'au bout de la plage
 *   (ex. en baisse, à w = 0 son score peut devenir null et l'ancien premier repasser devant).
 *   On renvoie alors la borne où il cesse d'être premier, pour que la phrase affichée reste vraie.
 */
import type { Question } from '../content/schemas'
import type { Bascule, ComputeBascules, OptionsScore, PoidsThemes, Reponse } from './types'
import { classer, computeScores } from './score'
import {
  accord,
  echelleDe,
  poidsTheme,
  positionRetenue,
  premierDe,
  questionsRepondues,
  sansDoublons,
  statutsRetenus,
  type Classable,
} from './util'

/** Coefficients de score_c(w) = (a + b·w) / (c0 + d·w) pour un thème donné. */
export interface Coefficients {
  candidat_id: string
  a: number
  b: number
  c0: number
  d: number
  /** indépendante de w */
  couverture: number
}

export interface BasculeSens {
  seuil: number
  nouveau_premier: string
  /**
   * Fin de l'intervalle (dans le sens de parcours) où `nouveau_premier` reste en tête ;
   * null s'il le reste jusqu'à la borne (1 en hausse, 0 en baisse), borne comprise.
   */
  limite: number | null
}

/** Bascules dans les deux sens pour un thème (null = aucune bascule dans ce sens). */
export interface BasculesDuTheme {
  theme_id: string
  poids_actuel: number
  premier_actuel: string
  hausse: BasculeSens | null
  baisse: BasculeSens | null
}

/** Score du candidat pour un poids w du thème étudié (null si dénominateur nul). */
export function scoreEn(k: Coefficients, w: number): number | null {
  const den = k.c0 + k.d * w
  return den > 0 ? (k.a + k.b * w) / den : null
}

/** Coefficients de chaque candidat pour le thème `themeId`. */
export function coefficients(
  questions: Question[],
  reponses: Reponse[],
  poids: PoidsThemes,
  candidatIds: string[],
  themeId: string,
  opts?: OptionsScore,
): Coefficients[] {
  const statuts = statutsRetenus(opts)
  const echelle = echelleDe(opts)
  const repondues = questionsRepondues(questions, reponses)
  const n = repondues.length
  return sansDoublons(candidatIds).map((candidatId) => {
    const k: Coefficients = { candidat_id: candidatId, a: 0, b: 0, c0: 0, d: 0, couverture: 0 }
    let nbPos = 0
    for (const { question, position_joueur, importance } of repondues) {
      const pc = positionRetenue(question, candidatId, statuts)
      if (pc === null) continue
      nbPos++
      const acc = accord(position_joueur, pc, echelle)
      if (question.theme_id === themeId) {
        k.b += acc * importance
        k.d += importance
      } else {
        const p = importance * poidsTheme(poids, question.theme_id)
        k.a += acc * p
        k.c0 += p
      }
    }
    k.couverture = n > 0 ? nbPos / n : 0
    return k
  })
}

const TOL = 1e-12

/**
 * Racines réelles de A·w² + B·w + C = 0 dans [0, 1] (bornes incluses, à TOL près).
 * Équation identiquement nulle → aucune racine (les deux scores sont égaux partout :
 * le départage est alors constant et ne crée pas de bascule).
 */
export function racinesDans01(A: number, B: number, C: number): number[] {
  const echelle = Math.max(Math.abs(A), Math.abs(B), Math.abs(C))
  if (echelle === 0) return []
  A /= echelle
  B /= echelle
  C /= echelle
  const brutes: number[] = []
  if (Math.abs(A) < TOL) {
    if (Math.abs(B) >= TOL) brutes.push(-C / B)
  } else {
    let disc = B * B - 4 * A * C
    if (disc < -TOL) return []
    disc = Math.max(0, disc)
    // Formule numériquement stable (évite la soustraction de deux quantités proches).
    const q = -(B + (B >= 0 ? 1 : -1) * Math.sqrt(disc)) / 2
    if (q === 0) brutes.push(0)
    else brutes.push(q / A, C / q)
  }
  return brutes
    .filter((r) => Number.isFinite(r) && r >= -TOL && r <= 1 + TOL)
    .map((r) => Math.min(1, Math.max(0, r)))
}

/** Poids w où le score de `j` égale celui de `p` (entre 0 et 1). */
function croisements(p: Coefficients, j: Coefficients): number[] {
  // (a_j + b_j w)(c0_p + d_p w) - (a_p + b_p w)(c0_j + d_j w) = A w² + B w + C
  const A = j.b * p.d - p.b * j.d
  const B = j.a * p.d + j.b * p.c0 - p.a * j.d - p.b * j.c0
  const C = j.a * p.c0 - p.a * j.c0
  return racinesDans01(A, B, C)
}

/**
 * Premier du classement pour un poids w du thème étudié (même départage que `classer`).
 * null si personne n'a de score à ce poids : un « premier » désigné par le seul départage
 * (tous les scores null) n'est pas une bascule et n'est donc jamais annoncé comme tel.
 */
function premierEn(ks: Coefficients[], w: number): string | null {
  const xs: Classable[] = ks.map((k) => ({ candidat_id: k.candidat_id, score: scoreEn(k, w), couverture: k.couverture }))
  const p = premierDe(xs)
  return p && p.score !== null ? p.candidat_id : null
}

/**
 * Cherche, à partir de w0 et dans un sens, le premier point où le premier n'est plus `p0`.
 * `pts` : points critiques triés dans le sens de parcours, commençant par w0 et finissant par la borne.
 * Le premier est constant sur chaque intervalle ouvert entre deux points : on examine donc, dans
 * l'ordre, chaque point puis l'intervalle qui le suit. Une fois le nouveau premier trouvé, on continue
 * pour savoir jusqu'où il reste en tête (`limite`).
 */
function chercher(ks: Coefficients[], p0: string, pts: number[]): BasculeSens | null {
  // Segments dans le sens de parcours : point i (i > 0), puis intervalle ]pts[i], pts[i+1][.
  const segments: Array<{ debut: number; premier: () => string | null }> = []
  for (let i = 0; i < pts.length; i++) {
    if (i > 0) segments.push({ debut: pts[i], premier: () => premierEn(ks, pts[i]) })
    if (i + 1 < pts.length) segments.push({ debut: pts[i], premier: () => premierEn(ks, (pts[i] + pts[i + 1]) / 2) })
  }
  for (let s = 0; s < segments.length; s++) {
    const nouveau = segments[s].premier()
    if (nouveau === null || nouveau === p0) continue
    // Jusqu'où `nouveau` reste-t-il premier ? Premier segment suivant où ce n'est plus le cas.
    let limite: number | null = null
    for (let t = s + 1; t < segments.length; t++) {
      if (segments[t].premier() !== nouveau) {
        limite = segments[t].debut
        break
      }
    }
    return { seuil: segments[s].debut, nouveau_premier: nouveau, limite }
  }
  return null
}

/** Trie et dédoublonne (à TOL près) une liste de poids. */
function trierUniques(xs: number[]): number[] {
  const tries = [...xs].sort((x, y) => x - y)
  const out: number[] = []
  for (const x of tries) if (out.length === 0 || x - out[out.length - 1] > TOL) out.push(x)
  return out
}

/**
 * Bascules dans les deux sens pour un thème. `premierActuel` : premier calculé par
 * classer(computeScores(...)) (fourni pour garantir la cohérence avec l'écran de résultats).
 */
export function basculesDuTheme(
  questions: Question[],
  reponses: Reponse[],
  poids: PoidsThemes,
  candidatIds: string[],
  themeId: string,
  premierActuel: string,
  opts?: OptionsScore,
): BasculesDuTheme {
  const w0 = poidsTheme(poids, themeId)
  const ks = coefficients(questions, reponses, poids, candidatIds, themeId, opts)
  const p = ks.find((k) => k.candidat_id === premierActuel)
  const base: BasculesDuTheme = { theme_id: themeId, poids_actuel: w0, premier_actuel: premierActuel, hausse: null, baisse: null }
  if (!p) return base

  // Points critiques : tous les croisements entre deux candidats (pas seulement avec P0), pour savoir
  // aussi où le NOUVEAU premier cède à son tour la tête (borne `limite`). Entre deux points, le premier
  // est constant ; la recherche du seuil n'en est pas changée (avant lui, seul P0 est en tête).
  const critiques = [0, 1, w0]
  // Ordre canonique (par identifiant) : le résultat ne dépend pas de l'ordre de `candidatIds`.
  const tries = [...ks].sort((x, y) => (x.candidat_id < y.candidat_id ? -1 : x.candidat_id > y.candidat_id ? 1 : 0))
  for (let i = 0; i < tries.length; i++)
    for (let j = i + 1; j < tries.length; j++) critiques.push(...croisements(tries[i], tries[j]))
  const pts = trierUniques(critiques)
  // Le point le plus proche de w0 peut différer de w0 de moins de TOL : on le remplace par w0.
  const audessus = [w0, ...pts.filter((x) => x - w0 > TOL)]
  const endessous = [w0, ...pts.filter((x) => w0 - x > TOL).reverse()]

  return {
    ...base,
    hausse: chercher(ks, premierActuel, audessus),
    baisse: chercher(ks, premierActuel, endessous),
  }
}

/** Premier actuel (classement complet de computeScores, départage de `classer`). */
function premierActuel(
  questions: Question[],
  reponses: Reponse[],
  poids: PoidsThemes,
  candidatIds: string[],
  opts?: OptionsScore,
): string | null {
  return classer(computeScores(questions, reponses, poids, candidatIds, opts))[0]?.candidat_id ?? null
}

/** Thèmes présents parmi les questions répondues, dans l'ordre de première apparition. */
function themesRepondus(questions: Question[], reponses: Reponse[]): string[] {
  return sansDoublons(questionsRepondues(questions, reponses).map((r) => r.question.theme_id))
}

/** Analyse complète, dans les deux sens, pour chaque thème répondu. */
export function computeBasculesDetaillees(
  questions: Question[],
  reponses: Reponse[],
  poids: PoidsThemes,
  candidatIds: string[],
  opts?: OptionsScore,
): BasculesDuTheme[] {
  const p0 = premierActuel(questions, reponses, poids, candidatIds, opts)
  if (p0 === null) return []
  return themesRepondus(questions, reponses).map((t) =>
    basculesDuTheme(questions, reponses, poids, candidatIds, t, p0, opts),
  )
}

/** Pour chaque thème répondu, la bascule la plus proche du poids actuel (voir l'en-tête). */
export const computeBascules: ComputeBascules = (questions, reponses, poids, candidatIds, opts) =>
  computeBasculesDetaillees(questions, reponses, poids, candidatIds, opts).map((d): Bascule => {
    const { hausse, baisse } = d
    let choix: { b: BasculeSens; sens: 'hausse' | 'baisse' } | null = null
    if (hausse && baisse) {
      choix = hausse.seuil - d.poids_actuel <= d.poids_actuel - baisse.seuil
        ? { b: hausse, sens: 'hausse' }
        : { b: baisse, sens: 'baisse' }
    } else if (hausse) choix = { b: hausse, sens: 'hausse' }
    else if (baisse) choix = { b: baisse, sens: 'baisse' }
    return {
      theme_id: d.theme_id,
      premier_actuel: d.premier_actuel,
      seuil: choix ? choix.b.seuil : null,
      sens: choix ? choix.sens : null,
      nouveau_premier: choix ? choix.b.nouveau_premier : null,
      // présent seulement si la bascule ne tient pas jusqu'au bout de la plage
      ...(choix && choix.b.limite !== null ? { limite: choix.b.limite } : {}),
    }
  })
