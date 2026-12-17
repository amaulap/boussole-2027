import { describe, expect, it } from 'vitest'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { analyserSources, dateValide, formaterRapport, joursEntre, lireContenuBrut, lireOptions } from './check-sources'
import { parseContent } from '../src/content/parse'
import type { ContentBundle, Question, Source } from '../src/content/schemas'

const src = (id: string, date_consultation: string, factice?: true): Source => ({
  id, organisme: 'O', titre: 'T', url: 'https://example.org/x', date_consultation, type: 'programme', ...(factice ? { factice } : {}),
})

const question = (id: string, positions: Question['positions'], date_maj = '2026-12-01'): Question => ({
  id, theme_id: 't', intitule: 'I', contexte: 'C', indicateurs: [], question_estimation: null,
  arguments_pour: [], arguments_contre: [], consensus_experts: 'non_applicable', consensus_note: '',
  consensus_source_ids: [], cout_estime: null, arbitrage_avec: [], positions, date_maj,
})

const pos = (candidat_id: string, o: Partial<Question['positions'][number]> = {}): Question['positions'][number] => ({
  candidat_id, valeur: 1, origine: 'programme', via_parti: false, proposition_anonymisee: 'P',
  source_ids: [], date: '2026-12-01', statut: 'verifie', ...o,
})

function bundle(): ContentBundle {
  return {
    themes: [{ id: 't', titre: 'T', description: 'D', icone: 'x', ordre: 1, factice: true }],
    candidats: [
      { id: 'a', type: 'candidat', nom: 'A', statut_declaration: 'declare', statut_source_ids: [], date_maj: '2026-01-01' },
      { id: 'b', type: 'candidat', nom: 'B', statut_declaration: 'declare', statut_source_ids: [], date_maj: '2026-12-01' },
    ],
    sources: [src('recente', '2026-12-10'), src('vieille', '2026-01-01', true)],
    indicateurs: [],
    questions: [
      question('q1', [
        // position ancienne mais source reconsultée récemment -> pas ancienne
        pos('a', { date: '2025-01-01', source_ids: ['recente'] }),
        // position et source anciennes -> ancienne
        pos('b', { date: '2026-02-01', source_ids: ['vieille'] }),
      ]),
      question('q2', [
        pos('a', { statut: 'a_verifier', valeur: 1, date: undefined, source_ids: ['vieille'], factice: true }),
        pos('b', { statut: 'non_positionne', valeur: null, date: undefined, source_ids: [], origine: undefined }),
      ], '2026-01-01'),
    ],
  }
}

describe('joursEntre / dateValide', () => {
  it('compte les jours entre deux dates', () => {
    expect(joursEntre('2026-12-01', '2026-12-17')).toBe(16)
    expect(joursEntre('2026-10-18', '2026-12-17')).toBe(60)
  })
  it('refuse les dates impossibles', () => {
    expect(dateValide('2026-02-28')).toBe(true)
    expect(dateValide('2026-02-30')).toBe(false)
    expect(dateValide('17/12/2026')).toBe(false)
  })
})

describe('analyserSources', () => {
  const r = analyserSources(bundle(), '2026-12-17')

  it('âge = date la plus récente entre la position et la consultation de ses sources', () => {
    expect(r.positionsAnciennes.map((p) => `${p.question_id}/${p.candidat_id}`)).toEqual(['q2/a', 'q1/b'])
    expect(r.positionsAnciennes[1]).toMatchObject({ date_reference: '2026-02-01', age_jours: 319 })
  })
  it('le seuil est strict : 60 jours pile ne sont pas « plus de 60 jours »', () => {
    const b = bundle()
    b.questions = [question('q', [pos('a', { date: '2026-10-18' })])]
    expect(analyserSources(b, '2026-12-17').positionsAnciennes).toHaveLength(0)
    expect(analyserSources(b, '2026-12-18').positionsAnciennes).toHaveLength(1)
  })
  it('liste les positions a_verifier et non_positionne', () => {
    expect(r.positionsAVerifier.map((p) => p.candidat_id)).toEqual(['a'])
    expect(r.positionsNonPositionnees).toEqual([{ question_id: 'q2', candidat_id: 'b', statut: 'non_positionne', date_reference: null, age_jours: null }])
  })
  it('une position non_positionne sans date n’est pas signalée comme « sans date »', () => {
    expect(r.positionsSansDate).toEqual([])
    const b = bundle()
    b.questions = [question('q', [pos('a', { date: undefined, source_ids: [] })])]
    expect(analyserSources(b, '2026-12-17').positionsSansDate).toHaveLength(1)
  })
  it('liste les sources, questions et candidats de plus de 60 jours', () => {
    expect(r.sourcesAnciennes.map((s) => s.id)).toEqual(['vieille'])
    expect(r.questionsAnciennes.map((q) => q.id)).toEqual(['q2'])
    expect(r.candidatsAnciens.map((c) => c.id)).toEqual(['a'])
  })
  it('liste le contenu factice', () => {
    expect(r.factice).toEqual({ themes: ['t'], candidats: [], sources: ['vieille'], indicateurs: [], questions: [], positions: 1 })
  })
  it('accepte un autre seuil', () => {
    expect(analyserSources(bundle(), '2026-12-17', 5).sourcesAnciennes.map((s) => s.id)).toEqual(['vieille', 'recente'])
  })
})

describe('formaterRapport', () => {
  it('produit un rapport lisible avec toutes les sections', () => {
    const txt = formaterRapport(analyserSources(bundle(), '2026-12-17'))
    expect(txt).toContain('date de référence 2026-12-17, seuil 60 jours')
    expect(txt).toContain('## Positions de plus de 60 jours (2)')
    expect(txt).toContain('q1 / b — référence 2026-02-01 (319 j)')
    expect(txt).toContain('## Positions à vérifier (a_verifier) (1)')
    expect(txt).toContain('## Positions non positionnées (non_positionne) (1)')
    expect(txt).toContain('## Sources consultées il y a plus de 60 jours (1)')
    expect(txt).toContain('## Contenu FACTICE (3 élément(s))')
  })
  it('affiche « (aucun) » pour une section vide', () => {
    const b = bundle()
    b.questions = []
    expect(formaterRapport(analyserSources(b, '2026-12-17'))).toContain('## Positions à vérifier (a_verifier) (0)\n  (aucun)')
  })
})

describe('lireOptions', () => {
  const now = new Date(2026, 11, 17, 12)
  it('date du jour et seuil 60 par défaut', () => {
    expect(lireOptions([], now)).toEqual({ date: '2026-12-17', seuil: 60 })
  })
  it('--date et --jours', () => {
    expect(lireOptions(['--date=2027-03-01', '--jours=30'], now)).toEqual({ date: '2027-03-01', seuil: 30 })
  })
  it('refuse une date ou un seuil invalide', () => {
    expect(() => lireOptions(['--date=2027-13-01'], now)).toThrow(/--date invalide/)
    expect(() => lireOptions(['--jours=-1'], now)).toThrow(/--jours invalide/)
  })
})

describe('lireContenuBrut : registre des sources multi-fichiers', () => {
  it('lit sources.json (facultatif) et sources/*.json, et refuse un id présent dans deux fichiers', () => {
    const root = mkdtempSync(join(tmpdir(), 'boussole-sources-'))
    try {
      const ecrire = (f: string, x: unknown) => writeFileSync(join(root, f), JSON.stringify(x))
      mkdirSync(join(root, 'sources'))
      ecrire('themes.json', [])
      ecrire('candidats.json', [])
      ecrire('sources/b.json', [src('s2', '2026-12-01')])
      ecrire('sources/a.json', [src('s1', '2026-12-01')])
      const brut = lireContenuBrut(root)
      expect(Object.keys(brut.sources)).toEqual(['sources/a.json', 'sources/b.json'])
      expect(brut.indicateurs).toEqual({})
      expect(parseContent(brut).bundle.sources.map((s) => s.id)).toEqual(['s1', 's2'])

      ecrire('sources.json', [src('s2', '2026-12-01')])
      const r = parseContent(lireContenuBrut(root))
      expect(r.issues.filter((i) => i.niveau === 'erreur').map((i) => i.message)).toEqual([
        'id en double : s2 (sources.json, sources/b.json)',
      ])
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
})

describe('contenu réel', () => {
  it('le rapport se calcule sur /content (contenu valide seulement)', () => {
    const { bundle: b } = parseContent(lireContenuBrut(resolve(import.meta.dirname, '..', 'content')))
    const r = analyserSources(b, '2026-12-17')
    expect(r.positionsAVerifier.length + r.positionsNonPositionnees.length).toBeLessThanOrEqual(
      b.questions.reduce((n, q) => n + q.positions.length, 0),
    )
    expect(formaterRapport(r)).toContain('# Rapport check-sources')
  })
})
