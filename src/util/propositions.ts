/**
 * Textes des propositions anonymisées montrées pendant la phase à l'aveugle (cahier §4.1.3.4).
 */
import type { Candidat, Question } from '../content/schemas'
import { positionRetenueDetail, STATUTS_PAR_DEFAUT } from '../engine/util'

/**
 * Propositions affichées pendant la phase à l'aveugle : pour chaque candidat ou parti, la position qui
 * entre dans le score (promesse, sinon vote réel ; vérifiée uniquement). Une position reprise du parti
 * (`via_parti`) est fusionnée avec celle du parti : on n'affiche que le texte du parti, une seule fois,
 * pour que rien ne trahisse le lien entre un candidat et son parti avant la révélation.
 */
export function textesPropositions(
  q: Question,
  candidats: Candidat[],
): { textes: string[]; nbSansPosition: number } {
  const partiDe = new Map(candidats.map((c) => [c.id, c.parti_id]))
  const textes = new Set<string>()
  let nbSansPosition = 0
  for (const c of candidats) {
    const p = positionRetenueDetail(q, c.id, STATUTS_PAR_DEFAUT)
    if (!p) {
      nbSansPosition++
      continue
    }
    const partiId = p.via_parti ? partiDe.get(c.id) : undefined
    const duParti = partiId ? positionRetenueDetail(q, partiId, STATUTS_PAR_DEFAUT) : null
    const texte = (duParti ?? p).proposition_anonymisee?.trim()
    if (texte) textes.add(texte)
  }
  return { textes: [...textes], nbSansPosition }
}
