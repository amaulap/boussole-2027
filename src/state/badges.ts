/**
 * Badges légers (cahier des charges §4.2).
 *
 * Règle de neutralité : un badge récompense UNIQUEMENT un comportement d'exploration
 * (avoir parcouru, consulté, réfléchi). Jamais le contenu d'une opinion, jamais un candidat.
 * Concrètement : aucune fonction ci-dessous ne lit la valeur d'une position (-2..+2) pour
 * décider d'un badge, ni `question.positions`, ni la liste des candidats.
 * (« A changé d'avis » ne regarde que le fait que la réponse ait changé, pas dans quel sens.)
 */
import { useEffect } from 'react'
import type { ContentBundle, Question } from '../content/schemas'
import { store, type EtatJoueur } from './store'

export type ContenuBadges = Pick<ContentBundle, 'themes' | 'questions' | 'indicateurs'>

/** Préfixes et identifiants de badges. Les badges « par thème » / « par question » sont suffixés par l'id. */
export const BADGE = {
  premiere_reponse: 'premiere_reponse',
  theme_termine: 'theme_termine:', // + theme_id
  toutes_quetes: 'toutes_quetes',
  sources_question: 'sources_question:', // + question_id
  estimations_toutes: 'estimations_toutes',
  changement_avis: 'changement_avis',
  changement_apres_argument: 'changement_apres_argument',
} as const

export interface DescriptionBadge {
  id: string
  titre: string
  description: string
}

/**
 * Sources « de la question » prises en compte pour le badge : indicateurs, comparaisons,
 * arguments, consensus et coût estimé. Les sources des positions des candidats sont EXCLUES :
 * pendant la phase à l'aveugle, les afficher pourrait révéler qui défend quoi.
 */
export function sourcesDeLaQuestion(q: Question, contenu: Pick<ContentBundle, 'indicateurs'>): string[] {
  const ids = new Set<string>()
  const ajouter = (xs: readonly string[] | undefined) => xs?.forEach((s) => ids.add(s))
  for (const indId of q.indicateurs) {
    const ind = contenu.indicateurs.find((i) => i.id === indId)
    if (!ind) continue
    ajouter(ind.source_ids)
    ind.comparaisons_ue?.forEach((c) => ids.add(c.source_id))
  }
  q.arguments_pour.forEach((a) => ajouter(a.source_ids))
  q.arguments_contre.forEach((a) => ajouter(a.source_ids))
  ajouter(q.consensus_source_ids)
  ajouter(q.cout_estime?.source_ids)
  return [...ids]
}

/** Une question est « vue » dès qu'une réponse existe, y compris « je ne sais pas ». */
export const questionVue = (etat: EtatJoueur, question_id: string) => question_id in etat.reponses

/** Calcule les badges mérités (fonction pure). L'ordre du résultat est stable. */
export function calculerBadges(etat: EtatJoueur, contenu: ContenuBadges): string[] {
  const res: string[] = []

  if (Object.keys(etat.reponses).length > 0) res.push(BADGE.premiere_reponse)

  const themesAvecQuestions = [...contenu.themes]
    .sort((a, b) => a.ordre - b.ordre)
    .filter((t) => contenu.questions.some((q) => q.theme_id === t.id))
  let tousTermines = themesAvecQuestions.length > 0
  for (const t of themesAvecQuestions) {
    const qs = contenu.questions.filter((q) => q.theme_id === t.id)
    if (qs.every((q) => questionVue(etat, q.id))) res.push(BADGE.theme_termine + t.id)
    else tousTermines = false
  }
  if (tousTermines) res.push(BADGE.toutes_quetes)

  const consultees = new Set(etat.sources_consultees)
  for (const q of contenu.questions) {
    const srcs = sourcesDeLaQuestion(q, contenu)
    if (srcs.length > 0 && srcs.every((s) => consultees.has(s))) res.push(BADGE.sources_question + q.id)
  }

  const avecMiniJeu = contenu.questions.filter((q) => q.question_estimation)
  if (avecMiniJeu.length > 0 && avecMiniJeu.every((q) => q.id in etat.estimations)) res.push(BADGE.estimations_toutes)

  // Changement d'avis : une réponse déjà donnée a été modifiée (position différente), quel qu'en soit le sens.
  const changements = etat.journal.filter((e) => e.avant !== null && e.avant.position !== e.apres.position)
  if (changements.length > 0) res.push(BADGE.changement_avis)
  if (changements.some((e) => typeof e.declencheur === 'string' && e.declencheur.trim() !== ''))
    res.push(BADGE.changement_apres_argument)

  return res
}

/** Libellé lisible d'un badge. Renvoie null pour un id inconnu (ex. contenu retiré depuis). */
export function decrireBadge(id: string, contenu: Pick<ContentBundle, 'themes' | 'questions'>): DescriptionBadge | null {
  if (id === BADGE.premiere_reponse)
    return { id, titre: 'Premier pas', description: 'Tu as répondu à une première question (« je ne sais pas » compte aussi).' }
  if (id === BADGE.toutes_quetes)
    return { id, titre: 'Tour complet', description: 'Tu as vu toutes les questions de toutes les quêtes.' }
  if (id === BADGE.estimations_toutes)
    return { id, titre: 'Estimateur', description: 'Tu as joué à tous les mini-jeux d’estimation, quel que soit ton écart avec la valeur réelle.' }
  if (id === BADGE.changement_avis)
    // Libellé purement descriptif : garder son avis n'est pas moins valable que le changer.
    return { id, titre: 'Réponse révisée', description: 'Tu as modifié au moins une de tes réponses.' }
  if (id === BADGE.changement_apres_argument)
    return { id, titre: 'À l’écoute des arguments', description: 'Tu as modifié une réponse en indiquant ce qui t’a fait changer d’avis.' }
  if (id.startsWith(BADGE.theme_termine)) {
    const t = contenu.themes.find((x) => x.id === id.slice(BADGE.theme_termine.length))
    return t ? { id, titre: `Quête terminée : ${t.titre}`, description: `Tu as vu toutes les questions du thème « ${t.titre} ».` } : null
  }
  if (id.startsWith(BADGE.sources_question)) {
    const q = contenu.questions.find((x) => x.id === id.slice(BADGE.sources_question.length))
    return q ? { id, titre: 'Lecteur de sources', description: `Tu as consulté toutes les sources de la question « ${q.intitule} ».` } : null
  }
  return null
}

/** Attribue (via store.badge) les badges mérités et pas encore enregistrés. Les badges ne sont jamais retirés. */
export function useAttribuerBadges(etat: EtatJoueur, contenu: ContenuBadges) {
  useEffect(() => {
    const deja = new Set(etat.badges)
    for (const b of calculerBadges(etat, contenu)) if (!deja.has(b)) store.badge(b)
  }, [etat, contenu])
}
