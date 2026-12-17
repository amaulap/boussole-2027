/**
 * Moteur de score (cahier des charges §5).
 *
 * Pour chaque question q répondue (hors « je ne sais pas ») et chaque candidat c positionné :
 *   accord(q, c)  = 1 - |position_joueur - position_c| / 4          (entre 0 et 1)
 *                   (échelle 'lineaire', par défaut ; 'camp' via opts.echelle, cf. ECHELLES)
 *   poids(q)      = importance_joueur(q) × poids_theme(theme(q))    (thème absent = 1)
 *   score(c)      = Σ accord × poids / Σ poids    sur les questions où c est positionné
 *   couverture(c) = nb questions où c est positionné / nb questions répondues
 *
 * « Positionné » = le candidat a, sur la question, une position dont le statut est retenu
 * (défaut : 'verifie' uniquement ; 'a_verifier' seulement si demandé via opts.statutsRetenus)
 * ET dont la valeur n'est pas nulle. Les positions 'non_positionne' ne comptent jamais.
 * score = null si Σ poids = 0 (aucune question positionnée, ou toutes de poids nul).
 *
 * `computeScores` NE TRIE PAS : les résultats sont renvoyés dans l'ordre de `candidatIds`
 * (doublons retirés). Pour classer, utiliser `classer`.
 */
import type { ComputeScores, DetailQuestion, DetailTheme, ResultatCandidat } from './types'
import {
  accord,
  comparerClassement,
  ECART_ACCORD_MAX,
  echelleDe,
  EPS,
  poidsTheme,
  positionRetenue,
  questionsRepondues,
  sansDoublons,
  statutsRetenus,
} from './util'

/**
 * Seuil d'« accord » de l'échelle linéaire (écart de 0 ou 1 cran). Les décomptes `nb_accord`
 * reposent sur l'écart en crans (|pj - pc| <= 1), ce qui revient à accord >= 0.75 en linéaire
 * et reste identique quelle que soit l'échelle.
 */
export const SEUIL_ACCORD = 0.75

export const computeScores: ComputeScores = (questions, reponses, poids, candidatIds, opts) => {
  const statuts = statutsRetenus(opts)
  const echelle = echelleDe(opts)
  const repondues = questionsRepondues(questions, reponses)
  const nbRepondues = repondues.length

  return sansDoublons(candidatIds).map((candidatId): ResultatCandidat => {
    const parQuestion: DetailQuestion[] = []
    // Agrégats par thème, dans l'ordre de première apparition parmi les questions répondues.
    const themes = new Map<string, { num: number; den: number; nbPos: number; nbRep: number; nbAccord: number }>()
    let num = 0
    let den = 0
    let nbPositionne = 0
    let nbAccord = 0

    for (const { question, position_joueur, importance } of repondues) {
      const themeId = question.theme_id
      const p = importance * poidsTheme(poids, themeId)
      const pc = positionRetenue(question, candidatId, statuts)
      const a = pc === null ? null : accord(position_joueur, pc, echelle)

      let t = themes.get(themeId)
      if (!t) {
        t = { num: 0, den: 0, nbPos: 0, nbRep: 0, nbAccord: 0 }
        themes.set(themeId, t)
      }
      t.nbRep++

      if (a !== null) {
        nbPositionne++
        t.nbPos++
        num += a * p
        den += p
        t.num += a * p
        t.den += p
        if (pc !== null && Math.abs(position_joueur - pc) <= ECART_ACCORD_MAX) {
          nbAccord++
          t.nbAccord++
        }
      }

      parQuestion.push({
        question_id: question.id,
        theme_id: themeId,
        position_joueur,
        position_candidat: pc,
        accord: a,
        poids: p,
      })
    }

    const parTheme: DetailTheme[] = [...themes].map(([theme_id, t]) => ({
      theme_id,
      score: t.den > 0 ? t.num / t.den : null,
      nb_positionne: t.nbPos,
      nb_repondues: t.nbRep,
      nb_accord: t.nbAccord,
    }))

    return {
      candidat_id: candidatId,
      score: den > 0 ? num / den : null,
      couverture: nbRepondues > 0 ? nbPositionne / nbRepondues : 0,
      nb_positionne: nbPositionne,
      nb_repondues: nbRepondues,
      nb_accord: nbAccord,
      par_theme: parTheme,
      par_question: parQuestion,
    }
  })
}

/**
 * Classe les résultats (copie, l'entrée n'est pas modifiée), de façon déterministe :
 * score décroissant (null en dernier), puis couverture décroissante, puis identifiant croissant.
 * Deux scores qui diffèrent de moins de 1e-9 sont considérés comme égaux.
 * C'est la même règle que celle utilisée par l'analyse de sensibilité (`computeBascules`).
 */
export function classer<T extends ResultatCandidat>(resultats: readonly T[]): T[] {
  return [...resultats].sort(comparerClassement)
}

/**
 * Vrai si les deux premiers du classement sont ex æquo au score (même score à 1e-9 près,
 * non null) : l'UI doit alors le dire plutôt que de laisser croire à un vainqueur.
 */
export function premierExAequo(classes: readonly ResultatCandidat[]): boolean {
  if (classes.length < 2) return false
  const [a, b] = classes
  return a.score !== null && b.score !== null && Math.abs(a.score - b.score) < EPS
}
