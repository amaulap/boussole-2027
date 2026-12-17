/// <reference types="node" />
/**
 * Charge le vrai dossier /content depuis le disque (comme scripts/validate-content.ts) et vérifie qu'il est valide.
 */
import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseContent } from './parse'

const root = fileURLToPath(new URL('../../content/', import.meta.url))
const json = (p: string): unknown => JSON.parse(readFileSync(p, 'utf8'))
const dir = (d: string): Record<string, unknown> => {
  const abs = join(root, d)
  if (!existsSync(abs)) return {}
  return Object.fromEntries(readdirSync(abs).filter((f) => f.endsWith('.json')).map((f) => [`${d}/${f}`, json(join(abs, f))]))
}

const { bundle, issues } = parseContent({
  themes: json(join(root, 'themes.json')),
  candidats: json(join(root, 'candidats.json')),
  sources: json(join(root, 'sources.json')),
  indicateurs: dir('indicateurs'),
  questions: dir('questions'),
})

describe('contenu réel (/content)', () => {
  it('ne contient aucune erreur de validation (mode non strict)', () => {
    expect(issues.filter((i) => i.niveau === 'erreur')).toEqual([])
  })

  it('contient au moins un thème et une question', () => {
    expect(bundle.themes.length).toBeGreaterThan(0)
    expect(bundle.questions.length).toBeGreaterThan(0)
  })

  it('chaque thème a au moins une question', () => {
    for (const t of bundle.themes) expect(bundle.questions.some((q) => q.theme_id === t.id), t.id).toBe(true)
  })

  it('les propositions anonymisées ne révèlent pas le nom ni l’id du candidat ou du parti', () => {
    const noms = bundle.candidats.flatMap((c) => [c.id, c.nom])
    for (const q of bundle.questions)
      for (const p of q.positions)
        for (const n of noms) expect(p.proposition_anonymisee ?? '', `${q.id}/${p.candidat_id}`).not.toContain(n)
  })
})

/** Phase 2 : tout le contenu est factice et doit le rester manifestement. Ce bloc disparaîtra en phase 3. */
describe.runIf(bundle.questions.some((q) => q.factice))('contenu FACTICE (phase 2)', () => {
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
