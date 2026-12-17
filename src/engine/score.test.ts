import { describe, expect, it } from 'vitest'
import type { Question, ValeurPosition } from '../content/schemas'
import { classer, computeScores, premierExAequo } from './score'
import { accord, ECHELLES } from './util'
import type { Reponse, ResultatCandidat } from './types'

// ---------------------------------------------------------------------------------------------
// Fabriques de données de test (factices, sans aucun contenu politique).
// ---------------------------------------------------------------------------------------------

type Statut = 'verifie' | 'a_verifier' | 'non_positionne'
interface Pos { c: string; v: ValeurPosition | null; s?: Statut; via_parti?: boolean; o?: 'programme' | 'declaration' | 'vote' }

function question(id: string, theme_id: string, positions: Pos[]): Question {
  return {
    id,
    theme_id,
    intitule: `Question factice ${id}`,
    contexte: 'Contexte factice',
    indicateurs: [],
    question_estimation: null,
    arguments_pour: [],
    arguments_contre: [],
    consensus_experts: 'non_applicable',
    consensus_note: '',
    consensus_source_ids: [],
    cout_estime: null,
    arbitrage_avec: [],
    positions: positions.map((p) => ({
      candidat_id: p.c,
      valeur: p.v,
      via_parti: p.via_parti ?? false,
      ...(p.o ? { origine: p.o } : {}),
      source_ids: [],
      statut: p.s ?? (p.v === null ? 'non_positionne' : 'verifie'),
    })),
    date_maj: '2026-01-01',
    factice: true,
  }
}

const rep = (question_id: string, position: ValeurPosition | null, importance: 0 | 1 | 2 | 3): Reponse => ({
  question_id,
  position,
  importance,
})

const par = (rs: ResultatCandidat[], id: string): ResultatCandidat => {
  const r = rs.find((x) => x.candidat_id === id)
  if (!r) throw new Error(`candidat ${id} absent`)
  return r
}

// ---------------------------------------------------------------------------------------------
// Jeu de référence calculé à la main.
//
// Joueur : q1 (t1) = +2, importance 3 ; q2 (t1) = 0, importance 1 ; q3 (t2) = -1, importance 2.
// Poids des thèmes : t1 = 1, t2 = 0,5  →  poids(q1) = 3, poids(q2) = 1, poids(q3) = 1.
//
// A : q1 +2 (accord 1), q2 -2 (accord 0,5), q3 +1 (accord 0,5)
//     score = (3×1 + 1×0,5 + 1×0,5) / 5 = 0,8 ; couverture 3/3 ; accords ≥ 0,75 : 1
//     t1 : (3 + 0,5) / 4 = 0,875 ; t2 : 0,5
// B : q1 0 (accord 0,5), q2 0 « a_verifier » (accord 1 si retenu), q3 -1 via le parti (accord 1)
//     défaut : (3×0,5 + 1×1) / 4 = 0,625 ; couverture 2/3
//     avec a_verifier : (1,5 + 1 + 1) / 5 = 0,7 ; couverture 3/3
// C : q1 non positionné → score null, couverture 0
// D : aucune position → score null, couverture 0
// ---------------------------------------------------------------------------------------------

const Q = [
  question('q1', 't1', [
    { c: 'a', v: 2 },
    { c: 'b', v: 0 },
    { c: 'c', v: null },
  ]),
  question('q2', 't1', [
    { c: 'a', v: -2 },
    { c: 'b', v: 0, s: 'a_verifier' },
  ]),
  question('q3', 't2', [
    { c: 'a', v: 1 },
    { c: 'b', v: -1, via_parti: true },
  ]),
]
const R = [rep('q1', 2, 3), rep('q2', 0, 1), rep('q3', -1, 2)]
const POIDS = { t1: 1, t2: 0.5 }
const IDS = ['a', 'b', 'c', 'd']

describe('computeScores — exemple calculé à la main', () => {
  const res = computeScores(Q, R, POIDS, IDS)

  it('renvoie un résultat par candidat, dans l’ordre de candidatIds (pas de tri)', () => {
    expect(res.map((r) => r.candidat_id)).toEqual(['a', 'b', 'c', 'd'])
  })

  it('candidat A : score, couverture, accords', () => {
    const a = par(res, 'a')
    expect(a.score).toBeCloseTo(0.8, 12)
    expect(a.couverture).toBe(1)
    expect(a.nb_positionne).toBe(3)
    expect(a.nb_repondues).toBe(3)
    expect(a.nb_accord).toBe(1)
  })

  it('candidat A : détail par thème', () => {
    const a = par(res, 'a')
    expect(a.par_theme.map((t) => t.theme_id)).toEqual(['t1', 't2'])
    expect(a.par_theme[0]).toMatchObject({ nb_positionne: 2, nb_repondues: 2, nb_accord: 1 })
    expect(a.par_theme[0].score).toBeCloseTo(0.875, 12)
    expect(a.par_theme[1]).toMatchObject({ nb_positionne: 1, nb_repondues: 1, nb_accord: 0 })
    expect(a.par_theme[1].score).toBeCloseTo(0.5, 12)
  })

  it('candidat A : détail par question', () => {
    expect(par(res, 'a').par_question).toEqual([
      { question_id: 'q1', theme_id: 't1', position_joueur: 2, position_candidat: 2, accord: 1, poids: 3 },
      { question_id: 'q2', theme_id: 't1', position_joueur: 0, position_candidat: -2, accord: 0.5, poids: 1 },
      { question_id: 'q3', theme_id: 't2', position_joueur: -1, position_candidat: 1, accord: 0.5, poids: 1 },
    ])
  })

  it('candidat B : position « a_verifier » exclue par défaut, position via_parti comptée', () => {
    const b = par(res, 'b')
    expect(b.score).toBeCloseTo(0.625, 12)
    expect(b.couverture).toBeCloseTo(2 / 3, 12)
    expect(b.nb_positionne).toBe(2)
    expect(b.nb_accord).toBe(1)
    const q2 = b.par_question.find((d) => d.question_id === 'q2')
    expect(q2).toMatchObject({ position_candidat: null, accord: null, poids: 1 })
    const q3 = b.par_question.find((d) => d.question_id === 'q3')
    expect(q3).toMatchObject({ position_candidat: -1, accord: 1 })
    expect(b.par_theme[0]).toMatchObject({ theme_id: 't1', nb_positionne: 1, nb_repondues: 2, nb_accord: 0 })
    expect(b.par_theme[0].score).toBeCloseTo(0.5, 12)
  })

  it('candidat B : position « a_verifier » incluse si demandé', () => {
    const b = par(computeScores(Q, R, POIDS, IDS, { statutsRetenus: ['verifie', 'a_verifier'] }), 'b')
    expect(b.score).toBeCloseTo(0.7, 12)
    expect(b.couverture).toBe(1)
    expect(b.nb_accord).toBe(2)
  })

  it('statutsRetenus = [a_verifier] seul : seules les positions à vérifier comptent', () => {
    const b = par(computeScores(Q, R, POIDS, IDS, { statutsRetenus: ['a_verifier'] }), 'b')
    expect(b.score).toBe(1)
    expect(b.couverture).toBeCloseTo(1 / 3, 12)
  })

  it('candidat non positionné (statut non_positionne) ou absent : score null, couverture 0', () => {
    for (const id of ['c', 'd']) {
      const r = par(res, id)
      expect(r.score).toBeNull()
      expect(r.couverture).toBe(0)
      expect(r.nb_positionne).toBe(0)
      expect(r.nb_repondues).toBe(3)
      expect(r.par_theme.every((t) => t.score === null)).toBe(true)
      expect(r.par_question.every((d) => d.accord === null && d.position_candidat === null)).toBe(true)
    }
  })

  it('classement : A, B, puis C et D (null) départagés par identifiant', () => {
    expect(classer(res).map((r) => r.candidat_id)).toEqual(['a', 'b', 'c', 'd'])
  })
})

describe('computeScores — accord sur toute l’échelle', () => {
  it('accord = 1 - |pj - pc| / 4 pour chaque écart possible', () => {
    const valeurs: ValeurPosition[] = [-2, -1, 0, 1, 2]
    for (const pj of valeurs) {
      for (const pc of valeurs) {
        const r = computeScores([question('q', 't', [{ c: 'x', v: pc }])], [rep('q', pj, 1)], {}, ['x'])[0]
        expect(r.score).toBe(1 - Math.abs(pj - pc) / 4)
        expect(r.nb_accord).toBe(Math.abs(pj - pc) <= 1 ? 1 : 0)
      }
    }
  })
})

describe('échelles d’accord — tables complètes 5×5', () => {
  const valeurs: ValeurPosition[] = [-2, -1, 0, 1, 2]
  // Lignes : joueur -2..+2 ; colonnes : candidat -2..+2. Valeurs exactes en fractions.
  const LINEAIRE = [
    [4, 3, 2, 1, 0],
    [3, 4, 3, 2, 1],
    [2, 3, 4, 3, 2],
    [1, 2, 3, 4, 3],
    [0, 1, 2, 3, 4],
  ].map((l) => l.map((n) => n / 4))
  // camp : -2,-1,0,+1,+2 -> -3,-2,0,+2,+3 ; accord = 1 - |vj - vc| / 6
  const CAMP = [
    [6, 5, 3, 1, 0],
    [5, 6, 4, 2, 1],
    [3, 4, 6, 4, 3],
    [1, 2, 4, 6, 5],
    [0, 1, 3, 5, 6],
  ].map((l) => l.map((n) => n / 6))

  it.each([
    ['lineaire', LINEAIRE],
    ['camp', CAMP],
  ] as const)('échelle %s : accord(pj, pc) et score computeScores', (echelle, table) => {
    valeurs.forEach((pj, i) =>
      valeurs.forEach((pc, j) => {
        expect(accord(pj, pc, echelle), `${pj}/${pc}`).toBeCloseTo(table[i][j], 12)
        const r = computeScores([question('q', 't', [{ c: 'x', v: pc }])], [rep('q', pj, 1)], {}, ['x'], { echelle })[0]
        expect(r.score, `${pj}/${pc}`).toBeCloseTo(table[i][j], 12)
        // « en accord » = écart de 0 ou 1 cran, quelle que soit l'échelle
        expect(r.nb_accord).toBe(Math.abs(pj - pc) <= 1 ? 1 : 0)
      }),
    )
  })

  it('échelle camp : valeurs de référence', () => {
    expect(accord(2, 1, 'camp')).toBeCloseTo(5 / 6, 12)
    expect(accord(1, 0, 'camp')).toBeCloseTo(2 / 3, 12)
    expect(accord(1, -1, 'camp')).toBeCloseTo(1 / 3, 12)
    expect(accord(2, -1, 'camp')).toBeCloseTo(1 / 6, 12)
    expect(accord(2, 0, 'camp')).toBeCloseTo(1 / 2, 12)
  })

  it('échelle linéaire par défaut ; +1/-1 et +2/0 y sont à égalité (0,5)', () => {
    expect(accord(1, -1)).toBe(0.5)
    expect(accord(2, 0)).toBe(0.5)
    const sansOpt = computeScores([question('q', 't', [{ c: 'x', v: -1 }])], [rep('q', 1, 1)], {}, ['x'])[0]
    expect(sansOpt.score).toBe(0.5)
  })

  it('tables symétriques, 1 sur la diagonale, 0 aux extrêmes opposés', () => {
    for (const e of ['lineaire', 'camp'] as const) {
      expect(ECHELLES[e].valeurs[2] - ECHELLES[e].valeurs[-2]).toBe(ECHELLES[e].ecart_max)
      for (const a of valeurs) {
        expect(accord(a, a, e)).toBe(1)
        for (const b of valeurs) expect(accord(a, b, e)).toBe(accord(b, a, e))
      }
      expect(accord(-2, 2, e)).toBe(0)
    }
  })
})

describe('computeScores — cas limites', () => {
  it('aucune réponse : score null, couverture 0, détails vides', () => {
    const r = computeScores(Q, [], POIDS, ['a'])[0]
    expect(r).toEqual({
      candidat_id: 'a',
      score: null,
      couverture: 0,
      nb_positionne: 0,
      nb_repondues: 0,
      nb_accord: 0,
      par_theme: [],
      par_question: [],
    })
  })

  it('tout en « je ne sais pas » : identique à aucune réponse', () => {
    const r = computeScores(Q, [rep('q1', null, 3), rep('q2', null, 2), rep('q3', null, 0)], POIDS, ['a'])[0]
    expect(r.score).toBeNull()
    expect(r.couverture).toBe(0)
    expect(r.nb_repondues).toBe(0)
    expect(r.par_question).toEqual([])
  })

  it('« je ne sais pas » sur une question : exclue du score et du dénominateur de couverture', () => {
    const a = computeScores(Q, [rep('q1', 2, 3), rep('q2', null, 3), rep('q3', -1, 2)], POIDS, ['a'])[0]
    // (3×1 + 1×0,5) / 4
    expect(a.score).toBeCloseTo(0.875, 12)
    expect(a.nb_repondues).toBe(2)
    expect(a.couverture).toBe(1)
    expect(a.par_question.map((d) => d.question_id)).toEqual(['q1', 'q3'])
  })

  it('aucun candidat positionné : tous les scores null, couverture 0', () => {
    const qs = [question('q1', 't1', [{ c: 'a', v: null }]), question('q2', 't1', [])]
    const rs = computeScores(qs, [rep('q1', 1, 3), rep('q2', -1, 3)], {}, ['a', 'b'])
    expect(rs.map((r) => [r.score, r.couverture])).toEqual([[null, 0], [null, 0]])
    expect(classer(rs).map((r) => r.candidat_id)).toEqual(['a', 'b'])
  })

  it('toutes importances à 0 : score null mais couverture calculée', () => {
    const rs = computeScores(Q, [rep('q1', 2, 0), rep('q2', 0, 0), rep('q3', -1, 0)], POIDS, ['a', 'b'])
    expect(par(rs, 'a').score).toBeNull()
    expect(par(rs, 'a').couverture).toBe(1)
    expect(par(rs, 'a').nb_accord).toBe(1)
    expect(par(rs, 'a').par_theme.every((t) => t.score === null)).toBe(true)
    expect(par(rs, 'b').score).toBeNull()
    expect(par(rs, 'b').couverture).toBeCloseTo(2 / 3, 12)
    // départage par couverture : a (1) devant b (2/3)
    expect(classer(rs).map((r) => r.candidat_id)).toEqual(['a', 'b'])
  })

  it('importance 0 sur une question : positionnée (couverture) mais sans poids', () => {
    const a = computeScores(Q, [rep('q1', 2, 0), rep('q2', 0, 1), rep('q3', -1, 2)], POIDS, ['a'])[0]
    // (1×0,5 + 1×0,5) / 2
    expect(a.score).toBeCloseTo(0.5, 12)
    expect(a.couverture).toBe(1)
    expect(a.par_question[0].poids).toBe(0)
  })

  it('poids de thème à 0 : le thème ne pèse plus, son score de thème devient null', () => {
    const a = computeScores(Q, R, { t1: 1, t2: 0 }, ['a'])[0]
    expect(a.score).toBeCloseTo(0.875, 12)
    expect(a.couverture).toBe(1)
    expect(a.par_theme[1]).toMatchObject({ theme_id: 't2', score: null, nb_positionne: 1, nb_repondues: 1 })
    expect(a.par_question[2]).toMatchObject({ accord: 0.5, poids: 0 })
  })

  it('tous les poids de thème à 0 : score null', () => {
    const a = computeScores(Q, R, { t1: 0, t2: 0 }, ['a'])[0]
    expect(a.score).toBeNull()
    expect(a.couverture).toBe(1)
  })

  it('poids de thème absent = 1 ; hors bornes ramené dans [0, 1] ; non fini = 1', () => {
    const ref = computeScores(Q, R, { t1: 1, t2: 1 }, ['a'])[0].score
    expect(computeScores(Q, R, {}, ['a'])[0].score).toBe(ref)
    expect(computeScores(Q, R, { t1: 5, t2: Number.NaN }, ['a'])[0].score).toBe(ref)
    expect(computeScores(Q, R, { t1: 1, t2: -3 }, ['a'])[0].score).toBe(
      computeScores(Q, R, { t1: 1, t2: 0 }, ['a'])[0].score,
    )
  })

  it('le score est invariant si tous les poids de thème sont multipliés par une même constante', () => {
    const s1 = computeScores(Q, R, { t1: 1, t2: 0.5 }, ['a', 'b'])
    const s2 = computeScores(Q, R, { t1: 0.4, t2: 0.2 }, ['a', 'b'])
    s1.forEach((r, i) => expect(r.score).toBeCloseTo(s2[i].score as number, 12))
  })

  it('réponse en double : la dernière l’emporte ; réponse à une question inconnue : ignorée', () => {
    const a = computeScores(Q, [rep('q1', -2, 1), rep('zz', 2, 3), ...R], POIDS, ['a'])[0]
    expect(a.score).toBeCloseTo(0.8, 12)
    expect(a.nb_repondues).toBe(3)
  })

  it('position en double pour un même candidat : la première retenue l’emporte', () => {
    const qs = [question('q', 't', [{ c: 'x', v: -2, s: 'a_verifier' }, { c: 'x', v: 2 }, { c: 'x', v: 0 }])]
    expect(computeScores(qs, [rep('q', 2, 1)], {}, ['x'])[0].score).toBe(1)
    expect(computeScores(qs, [rep('q', 2, 1)], {}, ['x'], { statutsRetenus: ['verifie', 'a_verifier'] })[0].score).toBe(0)
  })

  it('promesse et vote pour un même candidat : la promesse entre dans le score, le vote seulement à défaut', () => {
    // Vote passé -2 (placé en premier), promesse +2 : la promesse l'emporte quel que soit l'ordre.
    const qs = [question('q', 't', [{ c: 'x', v: -2, o: 'vote' }, { c: 'x', v: 2, o: 'programme' }])]
    expect(computeScores(qs, [rep('q', 2, 1)], {}, ['x'])[0].score).toBe(1)
    // Promesse non vérifiée : le vote réel sert de position.
    const qs2 = [question('q', 't', [{ c: 'x', v: 2, o: 'programme', s: 'a_verifier' }, { c: 'x', v: -2, o: 'vote' }])]
    expect(computeScores(qs2, [rep('q', 2, 1)], {}, ['x'])[0].score).toBe(0)
    // Promesse « non positionné » : le vote réel sert de position.
    const qs3 = [question('q', 't', [{ c: 'x', v: null }, { c: 'x', v: 0, o: 'vote' }])]
    expect(computeScores(qs3, [rep('q', 2, 1)], {}, ['x'])[0].score).toBe(0.5)
  })

  it('aucun candidat demandé : liste vide ; candidat en double : dédoublonné', () => {
    expect(computeScores(Q, R, POIDS, [])).toEqual([])
    expect(computeScores(Q, R, POIDS, ['b', 'a', 'b']).map((r) => r.candidat_id)).toEqual(['b', 'a'])
  })

  it('n’altère pas ses entrées', () => {
    const qs = structuredClone(Q)
    const rs = structuredClone(R)
    const ps = { ...POIDS }
    computeScores(qs, rs, ps, IDS)
    expect(qs).toEqual(Q)
    expect(rs).toEqual(R)
    expect(ps).toEqual(POIDS)
  })

  it('score toujours dans [0, 1] et couverture dans [0, 1]', () => {
    const rs = computeScores(Q, R, POIDS, IDS, { statutsRetenus: ['verifie', 'a_verifier'] })
    for (const r of rs) {
      if (r.score !== null) {
        expect(r.score).toBeGreaterThanOrEqual(0)
        expect(r.score).toBeLessThanOrEqual(1)
      }
      expect(r.couverture).toBeGreaterThanOrEqual(0)
      expect(r.couverture).toBeLessThanOrEqual(1)
    }
  })
})

describe('classer', () => {
  const r = (candidat_id: string, score: number | null, couverture: number): ResultatCandidat => ({
    candidat_id,
    score,
    couverture,
    nb_positionne: 0,
    nb_repondues: 0,
    nb_accord: 0,
    par_theme: [],
    par_question: [],
  })

  it('score décroissant, null en dernier, puis couverture décroissante, puis identifiant', () => {
    const entree = [
      r('n2', null, 0.5),
      r('n1', null, 0.5),
      r('n0', null, 0.9),
      r('bas', 0.5, 1),
      r('z', 0.8, 1),
      r('m', 0.8, 0.5),
      r('a', 0.8, 1),
      r('haut', 0.9, 0.1),
    ]
    expect(classer(entree).map((x) => x.candidat_id)).toEqual(['haut', 'a', 'z', 'm', 'bas', 'n0', 'n1', 'n2'])
  })

  it('ne modifie pas le tableau d’entrée', () => {
    const entree = [r('b', 0.1, 1), r('a', 0.9, 1)]
    classer(entree)
    expect(entree.map((x) => x.candidat_id)).toEqual(['b', 'a'])
  })

  it('déterministe quel que soit l’ordre d’entrée', () => {
    const base = [r('c', 0.5, 1), r('a', 0.5, 1), r('b', 0.5, 0.5), r('d', null, 1), r('e', 0.7, 0)]
    const attendu = ['e', 'a', 'c', 'b', 'd']
    for (let i = 0; i < base.length; i++) {
      const perm = [...base.slice(i), ...base.slice(0, i)].reverse()
      expect(classer(perm).map((x) => x.candidat_id)).toEqual(attendu)
    }
  })

  it('un écart d’arrondi flottant n’est pas un écart de score (ex æquo → identifiant)', () => {
    const entree = [r('b', 0.1 + 0.2, 1), r('a', 0.3, 1)]
    expect(0.1 + 0.2).not.toBe(0.3)
    expect(classer(entree).map((x) => x.candidat_id)).toEqual(['a', 'b'])
    expect(premierExAequo(classer(entree))).toBe(true)
  })

  it('égalité de score calculée par le moteur : départage par couverture puis identifiant', () => {
    // x et y : même accord sur q1 (seule question où tous deux sont positionnés) ; z aussi, mais
    // z est positionné sur q2 avec le même accord : même score, couverture supérieure.
    const qs = [
      question('q1', 't', [{ c: 'y', v: 1 }, { c: 'x', v: 1 }, { c: 'z', v: 1 }]),
      question('q2', 't', [{ c: 'z', v: 1 }]),
    ]
    const rs = computeScores(qs, [rep('q1', 0, 2), rep('q2', 0, 1)], {}, ['y', 'x', 'z'])
    expect(rs.map((x) => x.score)).toEqual([0.75, 0.75, 0.75])
    expect(classer(rs).map((x) => x.candidat_id)).toEqual(['z', 'x', 'y'])
  })

  it('premierExAequo : faux si le premier est seul en tête ou si les scores sont null', () => {
    expect(premierExAequo([])).toBe(false)
    expect(premierExAequo([r('a', 0.5, 1)])).toBe(false)
    expect(premierExAequo([r('a', 0.6, 1), r('b', 0.5, 1)])).toBe(false)
    expect(premierExAequo([r('a', null, 1), r('b', null, 1)])).toBe(false)
  })
})

// ---------------------------------------------------------------------------------------------
// Test croisé avec l'exemple pédagogique de la page Méthode (src/screens/Methode.tsx), qui calcule
// lui-même 65 % / 67 % : le moteur doit donner exactement la même chose.
// ---------------------------------------------------------------------------------------------
describe('exemple de la page Méthode', () => {
  it('donne score 0,65 et couverture 2/3, comme affiché sur la page', () => {
    const qs = [
      question('m1', 'alpha', [{ c: 'X', v: 1 }]),
      question('m2', 'beta', [{ c: 'X', v: 2 }]),
      question('m3', 'beta', [{ c: 'X', v: null }]),
    ]
    const [r] = computeScores(qs, [rep('m1', 2, 2), rep('m2', -1, 1), rep('m3', 0, 3)], { alpha: 1, beta: 0.5 }, ['X'])
    expect(r.score).toBeCloseTo(0.65, 12)
    expect(r.couverture).toBeCloseTo(2 / 3, 12)
  })
})
