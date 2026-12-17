import { describe, expect, it } from 'vitest'
import type { ContentBundle, Question, ValeurPosition } from '../src/content/schemas'
import type { Reponse } from '../src/engine/types'
import { classement, comparerEchelles, formaterComparaison, profilsMiroirs, profilsTypes, spearman } from './compare-echelles'

// Données de test abstraites (aucun contenu politique).
const question = (id: string, positions: Record<string, ValeurPosition | null>): Question => ({
  id, theme_id: 't', intitule: 'I', contexte: 'C', indicateurs: [], question_estimation: null,
  arguments_pour: [], arguments_contre: [], consensus_experts: 'non_applicable', consensus_note: '',
  consensus_source_ids: [], cout_estime: null, arbitrage_avec: [], date_maj: '2026-12-01',
  positions: Object.entries(positions).map(([candidat_id, valeur]) => ({
    candidat_id, valeur, via_parti: false, source_ids: [], statut: valeur === null ? 'non_positionne' : 'verifie',
  })),
})

const candidat = (id: string, type: 'candidat' | 'parti' = 'candidat') => ({
  id, type, nom: id.toUpperCase(), statut_declaration: 'sans_objet' as const, statut_source_ids: [], date_maj: '2026-12-01',
})

// Joueur : +1 partout. a : 0, 0, +1 ; b : +2, +2, +2.
// linéaire : a = (0,75 + 0,75 + 1) / 3 ≈ 0,833 ; b = 0,75      → a premier
// camp     : a = (2/3 + 2/3 + 1) / 3 ≈ 0,778 ; b = 5/6 ≈ 0,833 → b premier
const QS = [question('q1', { a: 0, b: 2, p: 1 }), question('q2', { a: 0, b: 2, p: -1 }), question('q3', { a: 1, b: 2, p: null })]
const BUNDLE: ContentBundle = {
  themes: [{ id: 't', titre: 'T', description: 'D', icone: 'x', ordre: 1 }],
  candidats: [candidat('a'), candidat('b'), candidat('p', 'parti')],
  sources: [],
  indicateurs: [],
  questions: QS,
}
const tousPlusUn: Reponse[] = QS.map((q) => ({ question_id: q.id, position: 1, importance: 1 }))

describe('compare-echelles', () => {
  it('cas construit : le premier change d’une échelle à l’autre', () => {
    const lin = classement(QS, tousPlusUn, ['a', 'b'], 'lineaire')
    const camp = classement(QS, tousPlusUn, ['a', 'b'], 'camp')
    expect(lin.premier).toBe('a')
    expect(lin.resultats[0].score).toBeCloseTo(2.5 / 3, 12)
    expect(camp.premier).toBe('b')
    expect(camp.resultats[0].score).toBeCloseTo(5 / 6, 12)
    expect(spearman(lin.ordre, camp.ordre)).toBe(-1)
  })

  it('spearman : ordres identiques = 1, moins de 2 éléments = null', () => {
    expect(spearman(['x', 'y', 'z'], ['x', 'y', 'z'])).toBe(1)
    expect(spearman(['x', 'y', 'z'], ['z', 'y', 'x'])).toBe(-1)
    expect(spearman(['x'], ['x'])).toBeNull()
  })

  it('profils types déterministes (même graine => mêmes réponses ; autre graine => autres)', () => {
    expect(profilsTypes(QS, 7, 3)).toEqual(profilsTypes(QS, 7, 3))
    expect(profilsTypes(QS, 7, 3)).not.toEqual(profilsTypes(QS, 8, 3))
    const ps = profilsTypes(QS, 7, 3)
    expect(ps.map((p) => p.id).slice(0, 4)).toEqual(['uniforme_001', 'uniforme_002', 'uniforme_003', 'tranche_001'])
    for (const p of ps.filter((x) => x.id.startsWith('tranche_')))
      for (const r of p.reponses) expect([null, -2, 2]).toContain(r.position)
    for (const p of ps.filter((x) => x.id.startsWith('nuance_')))
      for (const r of p.reponses) expect([null, -1, 1]).toContain(r.position)
  })

  it('profil miroir : répond exactement comme l’entité, « je ne sais pas » où elle n’est pas positionnée', () => {
    const p = profilsMiroirs(BUNDLE).find((x) => x.entite === 'p')!
    expect(p.reponses.map((r) => r.position)).toEqual([1, -1, null])
    // l'entité copiée a un accord de 100 % avec son miroir, quelle que soit l'échelle
    for (const e of ['lineaire', 'camp'] as const) expect(classement(QS, p.reponses, ['p'], e).resultats[0].score).toBe(1)
  })

  it('rapport : candidats et partis séparés, profils types + miroirs, sortie Markdown stable', () => {
    const r = comparerEchelles(BUNDLE, { graine: 1, nbParType: 5 })
    expect(r.listes.map((l) => [l.liste, l.ids])).toEqual([['candidats', ['a', 'b']], ['partis', ['p']]])
    expect(r.listes[0].profils).toHaveLength(4 * 5 + 3)
    expect(r.nbQuestionsPositionnees).toBe(3)
    const md = formaterComparaison(r)
    expect(md).toBe(formaterComparaison(comparerEchelles(BUNDLE, { graine: 1, nbParType: 5 })))
    expect(md).toContain('## Candidats (2)')
    expect(md).toContain('## Partis (1)')
    expect(md).toContain('Corrélation des rangs (Spearman)')
  })

  it('contenu vide : rapport « comparaison impossible », sans plantage', () => {
    const vide: ContentBundle = { themes: [], candidats: [], sources: [], indicateurs: [], questions: [] }
    expect(formaterComparaison(comparerEchelles(vide))).toContain('Comparaison impossible')
  })
})
