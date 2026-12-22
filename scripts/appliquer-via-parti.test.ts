import { describe, expect, it } from 'vitest'
import {
  appliquerViaParti, copieDuParti, formaterRapport,
  type CandidatBrut, type PositionBrute, type QuestionBrute,
} from './appliquer-via-parti'

// Données de test abstraites (aucun contenu politique).
const candidats: CandidatBrut[] = [
  { id: 'parti_a', type: 'parti' },
  { id: 'parti_b', type: 'parti' },
  { id: 'cand_a', type: 'candidat', parti_id: 'parti_a' },
  { id: 'cand_sans', type: 'candidat', parti_id: null },
]

const verifie = (candidat_id: string, valeur: number, extra: Partial<PositionBrute> = {}): PositionBrute => ({
  candidat_id, valeur, origine: 'programme', via_parti: false, proposition_anonymisee: 'Texte P',
  citation_courte: 'citation', source_ids: ['s1'], date: '2026-01-01', statut: 'verifie', ...extra,
})
const np = (candidat_id: string): PositionBrute => ({ candidat_id, valeur: null, source_ids: [], statut: 'non_positionne' })
const av = (candidat_id: string): PositionBrute => ({ candidat_id, valeur: null, source_ids: ['piste'], statut: 'a_verifier' })
const q = (positions: PositionBrute[]): QuestionBrute => ({ id: 'q1', date_maj: '2026-01-01', positions })
const promesse = (r: { questions: QuestionBrute[] }, id: string) =>
  r.questions[0].positions.find((p) => p.candidat_id === id && p.origine !== 'vote')

describe('appliquerViaParti', () => {
  it('crée une copie du parti pour un candidat non positionné (sans citation_courte)', () => {
    const r = appliquerViaParti([q([verifie('parti_a', 2), np('cand_a')])], candidats)
    expect(promesse(r, 'cand_a')).toEqual({
      candidat_id: 'cand_a', valeur: 2, origine: 'programme', via_parti: true, proposition_anonymisee: 'Texte P',
      source_ids: ['s1'], date: '2026-01-01', statut: 'verifie',
    })
    expect(r.evenements.map((e) => e.type)).toEqual(['cree'])
    expect(r.modifiees).toEqual(['q1'])
  })

  it('crée une copie quand le candidat n’a aucune entrée, et range les positions dans l’ordre du registre', () => {
    const r = appliquerViaParti([q([verifie('parti_a', 1), np('cand_sans')])], candidats)
    expect(r.questions[0].positions.map((p) => p.candidat_id)).toEqual(['parti_a', 'cand_a', 'cand_sans'])
    expect(promesse(r, 'cand_a')?.via_parti).toBe(true)
  })

  it('ne copie rien si le parti n’a pas de promesse vérifiée', () => {
    const r = appliquerViaParti([q([av('parti_a'), np('cand_a')])], candidats)
    expect(promesse(r, 'cand_a')).toEqual(np('cand_a'))
    expect(r.modifiees).toEqual([])
  })

  it('ne copie jamais un vote du parti', () => {
    const r = appliquerViaParti([q([verifie('parti_a', 2, { origine: 'vote' }), np('cand_a')])], candidats)
    expect(promesse(r, 'cand_a')).toEqual(np('cand_a'))
  })

  it('n’écrase pas la promesse vérifiée propre au candidat', () => {
    const propre = verifie('cand_a', -1, { proposition_anonymisee: 'Autre' })
    const r = appliquerViaParti([q([verifie('parti_a', 2), propre])], candidats)
    expect(promesse(r, 'cand_a')).toEqual(propre)
    expect(r.evenements).toEqual([])
  })

  it('conserve une piste a_verifier propre au candidat et la signale', () => {
    const r = appliquerViaParti([q([verifie('parti_a', 2), av('cand_a')])], candidats)
    expect(promesse(r, 'cand_a')).toEqual(av('cand_a'))
    expect(r.evenements.map((e) => e.type)).toEqual(['a_verifier_conserve'])
    expect(r.modifiees).toEqual([])
  })

  it('met à jour une copie quand la position du parti change', () => {
    const ancienne = copieDuParti('cand_a', verifie('parti_a', 1, { proposition_anonymisee: 'Ancien' }))
    const r = appliquerViaParti([q([verifie('parti_a', 2), ancienne])], candidats)
    expect(promesse(r, 'cand_a')).toMatchObject({ valeur: 2, proposition_anonymisee: 'Texte P', via_parti: true })
    expect(r.evenements.map((e) => e.type)).toEqual(['mis_a_jour'])
  })

  it('retire la copie quand le parti n’a plus de promesse vérifiée', () => {
    const copie = copieDuParti('cand_a', verifie('parti_a', 1))
    const r = appliquerViaParti([q([av('parti_a'), copie])], candidats)
    expect(promesse(r, 'cand_a')).toEqual(np('cand_a'))
    expect(r.evenements.map((e) => e.type)).toEqual(['retire'])
  })

  it('remplace une copie venant d’un autre parti que celui du candidat', () => {
    const mauvaise = copieDuParti('cand_a', verifie('parti_b', -2, { proposition_anonymisee: 'Texte B' }))
    const r = appliquerViaParti([q([verifie('parti_a', 1), verifie('parti_b', -2, { proposition_anonymisee: 'Texte B' }), mauvaise])], candidats)
    expect(promesse(r, 'cand_a')).toMatchObject({ valeur: 1, proposition_anonymisee: 'Texte P' })
    const r2 = appliquerViaParti([q([np('parti_a'), verifie('parti_b', -2), mauvaise])], candidats)
    expect(promesse(r2, 'cand_a')).toEqual(np('cand_a'))
  })

  it('retire une copie via_parti d’un candidat sans parti_id', () => {
    const copie = copieDuParti('cand_sans', verifie('parti_a', 1))
    const r = appliquerViaParti([q([verifie('parti_a', 1), np('cand_a'), copie])], candidats)
    expect(promesse(r, 'cand_sans')).toEqual(np('cand_sans'))
    expect(r.evenements.find((e) => e.candidat_id === 'cand_sans')?.type).toBe('retire')
  })

  it('signale un vote marqué via_parti sans le modifier', () => {
    const vote = verifie('cand_a', 1, { origine: 'vote', via_parti: true })
    const r = appliquerViaParti([q([np('parti_a'), np('cand_a'), vote])], candidats)
    expect(r.evenements.map((e) => e.type)).toEqual(['vote_via_parti'])
    expect(r.questions[0].positions).toContainEqual(vote)
  })

  it('est idempotent et ne modifie pas ses arguments', () => {
    const entree = [q([verifie('parti_a', 2), np('cand_a'), np('cand_sans')])]
    const avant = structuredClone(entree)
    const r1 = appliquerViaParti(entree, candidats)
    expect(entree).toEqual(avant)
    const r2 = appliquerViaParti(r1.questions, candidats)
    expect(r2.questions).toEqual(r1.questions)
    expect(r2.modifiees).toEqual([])
    expect(r2.evenements).toEqual([])
  })

  it('formate un rapport lisible', () => {
    const r = appliquerViaParti([q([verifie('parti_a', 2), np('cand_a')])], candidats)
    expect(formaterRapport(r)).toContain('Copies créées : 1')
    expect(formaterRapport(r)).toContain('q1 · cand_a')
  })
})
