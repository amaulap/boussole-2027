import { describe, expect, it } from 'vitest'
import type { Indicateur, Question } from '../content/schemas'
import type { Reponse } from '../engine/types'
import { calculerEnveloppe, partDeLaReference, referenceBudget } from './budget'

// Données de test FACTICES (aucune valeur réelle).
const q = (id: string, cout: Question['cout_estime']): Question => ({
  id, theme_id: 't', intitule: id, contexte: 'c', indicateurs: [], arguments_pour: [], arguments_contre: [],
  consensus_experts: 'non_applicable', consensus_note: '', consensus_source_ids: [], cout_estime: cout,
  arbitrage_avec: [], positions: [], date_maj: '2026-01-01', factice: true,
})
const cout = (min: number, max: number, unite = 'U') => ({ min, max, unite, source_ids: ['s'] })
const rep = (question_id: string, position: Reponse['position']): Reponse => ({ question_id, position, importance: 2 })

describe('calculerEnveloppe', () => {
  const questions = [q('a', cout(1, 2)), q('b', cout(10, 20)), q('c', null), q('d', cout(5, 5, 'V')), q('e', cout(100, 100))]
  it('additionne seulement les questions où le joueur est pour, par unité', () => {
    const r = { a: rep('a', 1), b: rep('b', 2), c: rep('c', 2), d: rep('d', 1), e: rep('e', 0) }
    const t = calculerEnveloppe(questions, r)
    expect(t).toHaveLength(2)
    const u = t.find((x) => x.unite === 'U')!
    expect([u.min, u.max, u.lignes.length]).toEqual([11, 22, 2])
  })
  it('ignore contre, neutre et je ne sais pas', () => {
    const r = { a: rep('a', -1), b: rep('b', null), e: rep('e', 0) }
    expect(calculerEnveloppe(questions, r)).toEqual([])
  })
})

describe('référence', () => {
  const ind: Indicateur = {
    id: 'ref', titre: 'Réf', unite: 'U', serie: [{ periode: 'p1', valeur: 50 }, { periode: 'p2', valeur: 200 }],
    source_ids: ['s'], nature: 'fait', note_methodo: 'n', factice: true,
  }
  it('absente => null', () => {
    expect(referenceBudget(new Map(), 'ref')).toBeNull()
    expect(referenceBudget(new Map([['ref', ind]]))).toBeNull() // aucun indicateur ne porte le rôle
  })
  it('sans id : retrouvée par son rôle dans le contenu (aucun id écrit dans le code)', () => {
    const autre: Indicateur = { ...ind, id: 'nimporte_quel_id', role: 'reference_budget_etat' }
    expect(referenceBudget(new Map([['ref', ind], ['nimporte_quel_id', autre]]))?.indicateur.id).toBe('nimporte_quel_id')
  })
  it('prend le dernier point et compare seulement à unité égale', () => {
    const ref = referenceBudget(new Map([['ref', ind]]), 'ref')!
    expect(ref.point.valeur).toBe(200)
    expect(partDeLaReference({ unite: 'U', min: 10, max: 20, lignes: [] }, ref)).toEqual({ min: 5, max: 10 })
    expect(partDeLaReference({ unite: 'V', min: 10, max: 20, lignes: [] }, ref)).toBeNull()
  })
})
