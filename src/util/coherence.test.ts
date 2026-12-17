import { describe, expect, it } from 'vitest'
import type { Question } from '../content/schemas'
import { argumentsAvocat } from './avocat'
import { questionsEnTension } from './coherence'

// Données de test FACTICES.
const arg = (texte: string) => ({ texte, nature: 'valeur' as const, source_ids: [] })
const q = (id: string, arbitrage_avec: string[] = []): Question => ({
  id, theme_id: 't', intitule: id, contexte: 'c', indicateurs: [],
  arguments_pour: [arg('P1'), arg('P2')], arguments_contre: [arg('C1'), arg('C2')],
  consensus_experts: 'non_applicable', consensus_note: '', consensus_source_ids: [], cout_estime: null,
  arbitrage_avec, positions: [], date_maj: '2026-01-01', factice: true,
})

describe('questionsEnTension', () => {
  const a = q('a', ['b']), b = q('b'), c = q('c', ['a']), d = q('d', ['a'])
  const all = [a, b, c, d]
  it('symétrique et limitée aux questions répondues (hors je ne sais pas)', () => {
    const rep = {
      b: { question_id: 'b', position: 1 as const, importance: 1 as const },
      c: { question_id: 'c', position: -2 as const, importance: 1 as const },
      d: { question_id: 'd', position: null, importance: 0 as const },
    }
    expect(questionsEnTension(a, all, rep).map((x) => x.id)).toEqual(['b', 'c'])
    expect(questionsEnTension(a, all, {})).toEqual([])
  })
})

describe('argumentsAvocat', () => {
  const x = q('x')
  it('pour => meilleur contre ; contre => meilleur pour ; neutre/je ne sais pas => un de chaque', () => {
    expect(argumentsAvocat(x, 2).map((a) => a.argument.texte)).toEqual(['C1'])
    expect(argumentsAvocat(x, -1).map((a) => a.argument.texte)).toEqual(['P1'])
    expect(argumentsAvocat(x, 0).map((a) => a.camp)).toEqual(['pour', 'contre'])
    expect(argumentsAvocat(x, null).map((a) => a.camp)).toEqual(['pour', 'contre'])
  })
})
