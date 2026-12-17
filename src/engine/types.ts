/**
 * Contrat du moteur de score (cf. cahier des charges §5). Implémentation : ./score.ts et ./sensibilite.ts.
 * Le moteur est pur (aucun accès à React ni au stockage) et entièrement testé.
 */
import type { Question, ValeurPosition } from '../content/schemas'

/** Réponse du joueur à une question. position = null signifie « je ne sais pas » (exclu du score). */
export interface Reponse {
  question_id: string
  position: ValeurPosition | null
  /** Importance donnée à la question : 0 à 3. */
  importance: 0 | 1 | 2 | 3
}

/** Poids par thème, entre 0 et 1 (le curseur affiche 0 à 100 %). Thème absent = poids 1. */
export type PoidsThemes = Record<string, number>

export interface OptionsScore {
  /**
   * Statuts de position pris en compte. Défaut : ['verifie'] uniquement (zéro invention :
   * une position non vérifiée n'entre pas dans le score).
   */
  statutsRetenus?: Array<'verifie' | 'a_verifier'>
  /**
   * Échelle de calcul de l'accord (voir ECHELLES dans ./util.ts). Défaut : 'lineaire'
   * (cahier §5 : accord = 1 - |pj - pc| / 4), seule échelle utilisée par l'app.
   * 'camp' : échelle alternative À L'ÉTUDE (non utilisée par l'app), qui creuse l'écart entre
   * deux camps opposés : -2,-1,0,+1,+2 valent -3,-2,0,+2,+3 et accord = 1 - |vj - vc| / 6.
   */
  echelle?: Echelle
}

/** Échelle de calcul de l'accord entre deux positions. */
export type Echelle = 'lineaire' | 'camp'

export interface DetailQuestion {
  question_id: string
  theme_id: string
  position_joueur: ValeurPosition
  /** null si le candidat n'est pas positionné (ou position non retenue) sur cette question. */
  position_candidat: ValeurPosition | null
  /** accord selon l'échelle (linéaire : 1 - |pj - pc| / 4), null si non positionné */
  accord: number | null
  poids: number
}

export interface DetailTheme {
  theme_id: string
  /** score sur les questions du thème où le candidat est positionné et dont le poids > 0 ; null sinon */
  score: number | null
  nb_positionne: number
  nb_repondues: number
  /** nb de questions où l'écart est de 0 ou 1 cran (|pj - pc| <= 1), quelle que soit l'échelle */
  nb_accord: number
}

export interface ResultatCandidat {
  candidat_id: string
  /** Σ accord × poids / Σ poids sur les questions où c est positionné ; null si Σ poids = 0 */
  score: number | null
  /** nb questions où c est positionné / nb questions répondues (hors « je ne sais pas ») ; 0 si aucune réponse */
  couverture: number
  nb_positionne: number
  nb_repondues: number
  nb_accord: number
  par_theme: DetailTheme[]
  par_question: DetailQuestion[]
}

/**
 * Seuil de bascule pour un thème : en faisant varier le poids de CE thème entre 0 et 1
 * (les autres restant fixes), à partir de quel poids le premier du classement change.
 */
export interface Bascule {
  theme_id: string
  /** Premier actuel (avec les poids courants). */
  premier_actuel: string
  /** Seuil (0..1) au-delà / en deçà duquel le premier change ; null si aucune bascule possible. */
  seuil: number | null
  /** 'hausse' : si le poids dépasse le seuil ; 'baisse' : s'il passe sous le seuil. */
  sens: 'hausse' | 'baisse' | null
  /** Nouveau premier après bascule. */
  nouveau_premier: string | null
  /**
   * Autre borne de l'intervalle où `nouveau_premier` est en tête, quand la bascule ne tient pas
   * jusqu'au bout de la plage (1 en hausse, 0 en baisse, bornes incluses). Absent ou null = elle tient
   * jusqu'au bout. Sinon, elle n'est garantie que strictement entre `seuil` et `limite`
   * (ex. en baisse, à 0 % le score du nouveau premier peut devenir non calculable).
   */
  limite?: number | null
}

export type ComputeScores = (
  questions: Question[],
  reponses: Reponse[],
  poids: PoidsThemes,
  candidatIds: string[],
  opts?: OptionsScore,
) => ResultatCandidat[]

export type ComputeBascules = (
  questions: Question[],
  reponses: Reponse[],
  poids: PoidsThemes,
  candidatIds: string[],
  opts?: OptionsScore,
) => Bascule[]
