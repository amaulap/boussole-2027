/**
 * Contenu FACTICE des fixtures (src/test/fixtures/content-factice), utilisé par les tests de l'UI
 * à la place du vrai /content (cf. ./contenuFactice.ts). Il doit rester valide, manifestement
 * factice, et couvrir toutes les fonctionnalités de l'UI.
 */
import { describe, expect, it } from 'vitest'
import { parseContent } from '../content/parse'
import { brutFactice } from './contenuFactice'

const { bundle, issues } = parseContent(brutFactice())

describe('fixtures : contenu factice valide', () => {
  it('aucune erreur de validation (mode non strict)', () => {
    expect(issues.filter((i) => i.niveau === 'erreur')).toEqual([])
  })
  it('refusé en mode strict', () => {
    expect(parseContent(brutFactice(), { strict: true }).issues.some((i) => /FACTICE interdit/.test(i.message))).toBe(true)
  })
  it('chaque thème a au moins une question', () => {
    for (const t of bundle.themes) expect(bundle.questions.some((q) => q.theme_id === t.id), t.id).toBe(true)
  })
})

/** Le contenu des fixtures est entièrement factice et doit le rester manifestement. */
describe('fixtures : contenu manifestement FACTICE', () => {
  const tout = [...bundle.themes, ...bundle.candidats, ...bundle.sources, ...bundle.indicateurs, ...bundle.questions]

  it('chaque entité et chaque position porte "factice": true', () => {
    for (const x of tout) expect(x.factice, x.id).toBe(true)
    for (const q of bundle.questions) for (const p of q.positions) expect(p.factice, `${q.id}/${p.candidat_id}`).toBe(true)
  })

  it('les URLs pointent vers https://example.org/factice/', () => {
    for (const s of bundle.sources) expect(s.url, s.id).toMatch(/^https:\/\/example\.org\/factice\//)
  })

  it('les textes sont marqués FACTICE', () => {
    for (const q of bundle.questions) {
      expect(q.intitule).toContain('FACTICE')
      expect(q.contexte).toMatch(/^FACTICE — /)
      for (const a of [...q.arguments_pour, ...q.arguments_contre]) expect(a.texte).toMatch(/^FACTICE — /)
    }
    for (const i of bundle.indicateurs) expect(i.titre).toContain('FACTICE')
    for (const s of bundle.sources) expect(s.titre).toMatch(/^FACTICE — /)
  })

  it('les nombres sont ronds (multiples de 5)', () => {
    const nombres = [
      ...bundle.indicateurs.flatMap((i) => [...i.serie.map((p) => p.valeur), ...(i.comparaisons_ue ?? []).map((c) => c.valeur)]),
      ...bundle.questions.flatMap((q) => (q.cout_estime ? [q.cout_estime.min, q.cout_estime.max] : [])),
    ]
    for (const n of nombres) expect(n % 5 === 0 || n === 1 || n === 2, String(n)).toBe(true)
  })

  it('couvre toutes les fonctionnalités de l’UI', () => {
    const qs = bundle.questions
    const positions = qs.flatMap((q) => q.positions)
    for (const t of ['finances', 'energie', 'justice']) expect(qs.filter((q) => q.theme_id === t).length, t).toBeGreaterThanOrEqual(2)
    expect(qs.some((q) => q.cout_estime)).toBe(true)
    expect(qs.some((q) => q.arbitrage_avec.some((a) => qs.some((x) => x.id === a)))).toBe(true)
    expect(qs.some((q) => q.question_estimation === null || q.question_estimation === undefined)).toBe(true)
    expect(qs.some((q) => q.consensus_experts === 'partiel' && q.consensus_source_ids.length > 0)).toBe(true)
    expect(bundle.indicateurs.some((i) => i.nature === 'projection' && i.hypotheses)).toBe(true)
    expect(bundle.indicateurs.some((i) => (i.comparaisons_ue ?? []).length > 0)).toBe(true)
    expect(positions.some((p) => p.statut === 'a_verifier')).toBe(true)
    expect(positions.some((p) => p.statut === 'non_positionne')).toBe(true)
    expect(positions.some((p) => p.via_parti)).toBe(true)
    expect(positions.some((p) => p.origine === 'vote')).toBe(true)
    expect(bundle.indicateurs.some((i) => i.id === 'factice_reference_budget_etat')).toBe(true)
    expect(bundle.indicateurs.filter((i) => i.role === 'reference_budget_etat').map((i) => i.id)).toEqual(['factice_reference_budget_etat'])
  })

  it('les arguments sont équilibrés (même nombre, longueurs comparables)', () => {
    expect(issues.filter((i) => i.niveau === 'avertissement' && /argument/.test(i.message))).toEqual([])
  })
})
