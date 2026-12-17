/**
 * Outils internes du moteur de score (purs, sans dépendance à React ni au stockage).
 * Partagés par ./score.ts et ./sensibilite.ts pour garantir qu'ils appliquent EXACTEMENT
 * les mêmes règles (questions retenues, positions retenues, poids, départage).
 */
import type { Position, Question, ValeurPosition } from '../content/schemas'
import type { Echelle, OptionsScore, PoidsThemes, Reponse } from './types'

/**
 * Tolérance de comparaison des scores. Deux scores dont l'écart est inférieur sont considérés
 * comme égaux (ex æquo) : on évite ainsi qu'une erreur d'arrondi flottant décide du classement.
 */
export const EPS = 1e-9

/** Statuts retenus par défaut : seules les positions vérifiées entrent dans le score. */
export const STATUTS_PAR_DEFAUT: ReadonlyArray<'verifie' | 'a_verifier'> = ['verifie']

/** Poids d'un thème, ramené dans [0, 1]. Thème absent (ou valeur non finie) = 1. */
export function poidsTheme(poids: PoidsThemes, themeId: string): number {
  const w = poids[themeId]
  if (w === undefined || !Number.isFinite(w)) return 1
  return Math.min(1, Math.max(0, w))
}

/** Importance d'une réponse, ramenée dans [0, 3] (défensif : le type la borne déjà). */
export function importanceBornee(r: Reponse): number {
  const i = Number(r.importance)
  if (!Number.isFinite(i)) return 0
  return Math.min(3, Math.max(0, i))
}

/**
 * Tables des échelles : valeur numérique de chaque position (-2..+2) et écart maximal.
 * accord = 1 - |valeur(pj) - valeur(pc)| / ecart_max, entre 0 et 1.
 * - 'lineaire' (cahier §5, utilisée par l'app) : chaque cran d'écart retire 0,25.
 * - 'camp' (à l'étude) : passer de 0 à ±1 coûte 2 et de ±1 à ±2 coûte 1, si bien qu'un
 *   désaccord de camp (+1 / -1 : accord 1/3) pèse plus qu'une nuance d'intensité (+2 / 0 : 1/2).
 */
export const ECHELLES: Readonly<Record<Echelle, { valeurs: Readonly<Record<ValeurPosition, number>>; ecart_max: number }>> = {
  lineaire: { valeurs: { [-2]: -2, [-1]: -1, 0: 0, 1: 1, 2: 2 }, ecart_max: 4 },
  camp: { valeurs: { [-2]: -3, [-1]: -2, 0: 0, 1: 2, 2: 3 }, ecart_max: 6 },
}

/** Échelle retenue (défaut : 'lineaire'). */
export function echelleDe(opts?: OptionsScore): Echelle {
  return opts?.echelle ?? 'lineaire'
}

/** Accord entre deux positions selon l'échelle (défaut linéaire : 1 - |pj - pc| / 4), entre 0 et 1. */
export function accord(pj: ValeurPosition, pc: ValeurPosition, echelle: Echelle = 'lineaire'): number {
  const { valeurs, ecart_max } = ECHELLES[echelle]
  return 1 - Math.abs(valeurs[pj] - valeurs[pc]) / ecart_max
}

/** Écart maximal (en crans de -2..+2) pour qu'une question compte comme « en accord ». */
export const ECART_ACCORD_MAX = 1

/** Une question répondue (hors « je ne sais pas »), avec la réponse du joueur. */
export interface QuestionRepondue {
  question: Question
  position_joueur: ValeurPosition
  importance: number
}

/**
 * Questions répondues, dans l'ordre du tableau `questions`.
 * - les réponses « je ne sais pas » (position = null) sont exclues ;
 * - une réponse à une question absente de `questions` est ignorée ;
 * - si plusieurs réponses portent sur la même question, la DERNIÈRE l'emporte.
 */
export function questionsRepondues(questions: Question[], reponses: Reponse[]): QuestionRepondue[] {
  const parId = new Map<string, Reponse>()
  for (const r of reponses) parId.set(r.question_id, r)
  const out: QuestionRepondue[] = []
  const vues = new Set<string>()
  for (const q of questions) {
    if (vues.has(q.id)) continue
    vues.add(q.id)
    const r = parId.get(q.id)
    if (!r || r.position === null || r.position === undefined) continue
    out.push({ question: q, position_joueur: r.position, importance: importanceBornee(r) })
  }
  return out
}

/**
 * Position retenue d'un candidat sur une question (celle qui entre dans le score).
 * Un candidat peut avoir au plus une PROMESSE (origine programme / déclaration, ou sans origine)
 * et un VOTE réel (origine vote), cf. validateBundle. Règle :
 *   1. la promesse l'emporte : c'est ce que le candidat propose pour 2027 ;
 *   2. à défaut de promesse retenue, le vote réel sert de position (position passée, étiquetée comme telle) ;
 * avec, à chaque étape, la PREMIÈRE position dont le statut est retenu et la valeur non nulle.
 * Une position `via_parti` est traitée comme les autres (l'étiquetage est l'affaire de l'UI).
 */
export function positionRetenueDetail(
  q: Question,
  candidatId: string,
  statuts: ReadonlyArray<string>,
): Position | null {
  let vote: Position | null = null
  for (const p of q.positions) {
    if (p.candidat_id !== candidatId) continue
    if (p.valeur === null) continue
    if (!statuts.includes(p.statut)) continue
    if (p.origine !== 'vote') return p
    if (vote === null) vote = p
  }
  return vote
}

/** Valeur de la position retenue (voir positionRetenueDetail) ; null si aucune. */
export function positionRetenue(
  q: Question,
  candidatId: string,
  statuts: ReadonlyArray<string>,
): ValeurPosition | null {
  return positionRetenueDetail(q, candidatId, statuts)?.valeur ?? null
}

export function statutsRetenus(opts?: OptionsScore): ReadonlyArray<string> {
  return opts?.statutsRetenus ?? STATUTS_PAR_DEFAUT
}

/** Liste sans doublons, ordre de première apparition conservé. */
export function sansDoublons<T>(xs: T[]): T[] {
  return [...new Set(xs)]
}

/** Élément minimal nécessaire au classement. */
export interface Classable {
  candidat_id: string
  score: number | null
  couverture: number
}

/**
 * Règle de départage unique (utilisée par `classer` ET par l'analyse de sensibilité) :
 * 1. score décroissant (un score null passe après tout score numérique ; écarts < EPS = égalité) ;
 * 2. couverture décroissante (écarts < EPS = égalité) ;
 * 3. identifiant croissant (ordre des codes UTF-16, indépendant de la locale).
 * Renvoie < 0 si `a` doit passer devant `b`.
 */
export function comparerClassement(a: Classable, b: Classable): number {
  if (a.score === null && b.score !== null) return 1
  if (a.score !== null && b.score === null) return -1
  if (a.score !== null && b.score !== null && Math.abs(a.score - b.score) >= EPS) {
    return b.score - a.score
  }
  if (Math.abs(a.couverture - b.couverture) >= EPS) return b.couverture - a.couverture
  if (a.candidat_id < b.candidat_id) return -1
  if (a.candidat_id > b.candidat_id) return 1
  return 0
}

/** Premier selon `comparerClassement` (null si la liste est vide). */
export function premierDe<T extends Classable>(xs: T[]): T | null {
  let best: T | null = null
  for (const x of xs) if (best === null || comparerClassement(x, best) < 0) best = x
  return best
}
