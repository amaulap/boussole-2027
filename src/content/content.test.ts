/// <reference types="node" />
/**
 * Vérifie le VRAI dossier /content, lu depuis le disque exactement comme par scripts/validate-content.ts
 * (registre des sources multi-fichiers compris). Le contenu factice des tests vit ailleurs
 * (src/test/fixtures/content-factice, vérifié par src/test/contenuFactice.test.ts).
 *
 * Depuis l'intégration finale de la phase 3 (2026-12-17), le contenu réel doit être complet : ce test exige
 * 0 erreur de validation, en mode normal ET en mode strict (aucun contenu factice), comme
 * `npm run validate-content:strict`. Il vérifie aussi le FORMAT de chaque fichier (schémas zod) pour donner
 * un message précis par fichier.
 */
import { describe, expect, it } from 'vitest'
import { fileURLToPath } from 'node:url'
import { parseContent } from './parse'
import { CandidatsFile, Indicateur, Question, SourcesFile, ThemesFile } from './schemas'
import { lireContenuBrut } from '../../scripts/lire-contenu'

const root = fileURLToPath(new URL('../../content/', import.meta.url))
const brut = lireContenuBrut(root)
const { bundle, issues } = parseContent(brut)

/** Erreurs de format (schéma zod) d'un fichier, en clair. */
const format = (schema: { safeParse: (x: unknown) => { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } } }, x: unknown) => {
  const r = schema.safeParse(x)
  return r.success ? [] : (r.error?.issues ?? []).map((i) => `${i.path.join('.')} : ${i.message}`)
}

describe('contenu réel (/content)', () => {
  it('chaque fichier respecte son schéma (format, mode non strict)', () => {
    expect(format(ThemesFile, brut.themes), 'themes.json').toEqual([])
    expect(format(CandidatsFile, brut.candidats), 'candidats.json').toEqual([])
    for (const [f, x] of Object.entries(brut.sources)) expect(format(SourcesFile, x), f).toEqual([])
    for (const [f, x] of Object.entries(brut.indicateurs)) expect(format(Indicateur, x), f).toEqual([])
    for (const [f, x] of Object.entries(brut.questions)) expect(format(Question, x), f).toEqual([])
  })

  it('ids uniques (registre des sources compris, tous fichiers confondus) et nom de fichier = id', () => {
    expect(issues.filter((i) => i.niveau === 'erreur' && /id en double|nom du fichier/.test(i.message))).toEqual([])
  })

  it('le registre des sources n’est pas lu depuis un ancien fichier factice', () => {
    for (const s of bundle.sources) expect(s.url, s.id).not.toMatch(/example\.org\/factice/)
  })

  it('aucun indicateur ni aucune question factice dans /content', () => {
    for (const x of [...bundle.indicateurs, ...bundle.questions]) expect(x.factice, x.id).toBeUndefined()
  })

  it('les propositions anonymisées ne révèlent pas le nom ni l’id du candidat ou du parti', () => {
    const noms = bundle.candidats.flatMap((c) => [c.id, c.nom])
    for (const q of bundle.questions)
      for (const p of q.positions)
        for (const n of noms) expect(p.proposition_anonymisee ?? '', `${q.id}/${p.candidat_id}`).not.toContain(n)
  })
})

describe('contenu réel (/content) — complet, mode strict', () => {
  const strict = parseContent(brut, { strict: true })

  it('aucune erreur de validation (mode non strict)', () => {
    expect(issues.filter((i) => i.niveau === 'erreur')).toEqual([])
  })

  it('aucune erreur en mode strict (aucun contenu FACTICE)', () => {
    expect(strict.issues.filter((i) => i.niveau === 'erreur')).toEqual([])
  })

  it('contient au moins un thème et une question', () => {
    expect(bundle.themes.length).toBeGreaterThan(0)
    expect(bundle.questions.length).toBeGreaterThan(0)
  })

  it('chaque thème a au moins une question', () => {
    for (const t of bundle.themes) expect(bundle.questions.some((q) => q.theme_id === t.id), t.id).toBe(true)
  })

  it('un indicateur porte le rôle reference_budget_etat', () => {
    expect(bundle.indicateurs.filter((i) => i.role === 'reference_budget_etat')).toHaveLength(1)
  })
})
