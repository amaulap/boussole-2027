import { describe, expect, it } from 'vitest'
import type { Question, ValeurPosition } from '../content/schemas'
import { classer, computeScores } from './score'
import {
  coefficients,
  computeBascules,
  computeBasculesDetaillees,
  racinesDans01,
  scoreEn,
} from './sensibilite'
import type { Echelle, OptionsScore, PoidsThemes, Reponse } from './types'
import { plageBascule } from '../util/bascule'

// ---------------------------------------------------------------------------------------------
// Fabriques (données factices, sans contenu politique)
// ---------------------------------------------------------------------------------------------

type Statut = 'verifie' | 'a_verifier' | 'non_positionne'
interface Pos { c: string; v: ValeurPosition | null; s?: Statut }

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
      via_parti: false,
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

const premier = (qs: Question[], rs: Reponse[], p: PoidsThemes, ids: string[], opts?: OptionsScore) =>
  classer(computeScores(qs, rs, p, ids, opts))[0]?.candidat_id ?? null

// ---------------------------------------------------------------------------------------------
// Exemple calculé à la main.
// Joueur : q1 (t1) = +2, importance 1 ; q2 (t2) = +2, importance 1.
// a : q1 +2 (accord 1), q2 -2 (accord 0).   b : q1 0 (accord 0,5), q2 +2 (accord 1).
// Poids t1 = v, t2 = w :  score_a = v / (v + w) ; score_b = (0,5 v + w) / (v + w).
//   - t2 varie (v = 1)   : a = 1/(1+w), b = (0,5+w)/(1+w) → égalité en w = 0,5.
//   - t1 varie (w = 0,4) : a = v/(v+0,4), b = (0,5v+0,4)/(v+0,4) → égalité en v = 0,8.
// ---------------------------------------------------------------------------------------------

const QM = [
  question('q1', 't1', [{ c: 'a', v: 2 }, { c: 'b', v: 0 }]),
  question('q2', 't2', [{ c: 'a', v: -2 }, { c: 'b', v: 2 }]),
]
const RM = [rep('q1', 2, 1), rep('q2', 2, 1)]

describe('computeBascules — exemple calculé à la main', () => {
  it('poids t1 = 1, t2 = 0,4 : a est premier ; b passe devant si t2 > 50 % ou si t1 < 80 %', () => {
    const poids = { t1: 1, t2: 0.4 }
    expect(premier(QM, RM, poids, ['a', 'b'])).toBe('a')
    const bs = computeBascules(QM, RM, poids, ['a', 'b'])
    expect(bs).toHaveLength(2)
    const [t1, t2] = bs
    expect(t1).toMatchObject({ theme_id: 't1', premier_actuel: 'a', sens: 'baisse', nouveau_premier: 'b' })
    expect(t1.seuil).toBeCloseTo(0.8, 12)
    expect(t2).toMatchObject({ theme_id: 't2', premier_actuel: 'a', sens: 'hausse', nouveau_premier: 'b' })
    expect(t2.seuil).toBeCloseTo(0.5, 12)
  })

  it('détail dans les deux sens', () => {
    const d = computeBasculesDetaillees(QM, RM, { t1: 1, t2: 0.4 }, ['a', 'b'])
    expect(d[0].poids_actuel).toBe(1)
    expect(d[0].hausse).toBeNull()
    expect(d[0].baisse?.nouveau_premier).toBe('b')
    expect(d[1].poids_actuel).toBe(0.4)
    expect(d[1].baisse).toBeNull()
    expect(d[1].hausse?.seuil).toBeCloseTo(0.5, 12)
  })

  it('le seuil est cohérent avec computeScores de part et d’autre', () => {
    const ids = ['a', 'b']
    expect(premier(QM, RM, { t1: 1, t2: 0.5 - 1e-6 }, ids)).toBe('a')
    expect(premier(QM, RM, { t1: 1, t2: 0.5 + 1e-6 }, ids)).toBe('b')
    expect(premier(QM, RM, { t1: 0.8 + 1e-6, t2: 0.4 }, ids)).toBe('a')
    expect(premier(QM, RM, { t1: 0.8 - 1e-6, t2: 0.4 }, ids)).toBe('b')
  })

  it('ordre des candidats en entrée sans effet', () => {
    expect(computeBascules(QM, RM, { t1: 1, t2: 0.4 }, ['b', 'a'])).toEqual(
      computeBascules(QM, RM, { t1: 1, t2: 0.4 }, ['a', 'b']),
    )
  })

  it('premier ex æquo au poids actuel (départage par identifiant) : seuil = poids actuel', () => {
    // t1 = 1, t2 = 0,5 : a et b à 2/3 chacun ; a gagne au départage (identifiant).
    const poids = { t1: 1, t2: 0.5 }
    expect(premier(QM, RM, poids, ['a', 'b'])).toBe('a')
    const [t1, t2] = computeBascules(QM, RM, poids, ['a', 'b'])
    // t2 au-dessus de 0,5 → b ; en dessous → a reste premier.
    expect(t2).toMatchObject({ premier_actuel: 'a', sens: 'hausse', nouveau_premier: 'b' })
    expect(t2.seuil).toBeCloseTo(0.5, 12)
    // t1 : égalité en v = 1 (borne) ; en dessous, b passe devant.
    expect(t1).toMatchObject({ premier_actuel: 'a', sens: 'baisse', nouveau_premier: 'b' })
    expect(t1.seuil).toBeCloseTo(1, 12)
  })

  it('premier ex æquo, départage favorable des deux côtés : départage par identifiant constant', () => {
    // x et y ont exactement le même profil : égalité pour tout poids, x reste premier → aucune bascule.
    const qs = [
      question('q1', 't1', [{ c: 'x', v: 1 }, { c: 'y', v: 1 }]),
      question('q2', 't2', [{ c: 'x', v: -1 }, { c: 'y', v: -1 }]),
    ]
    const bs = computeBascules(qs, [rep('q1', 2, 2), rep('q2', 2, 3)], { t1: 0.3, t2: 0.7 }, ['y', 'x'])
    for (const b of bs) expect(b).toMatchObject({ premier_actuel: 'x', seuil: null, sens: null, nouveau_premier: null })
  })
})

describe('computeBascules — cas limites', () => {
  it('aucun candidat ou aucune réponse : liste vide', () => {
    expect(computeBascules(QM, RM, {}, [])).toEqual([])
    expect(computeBascules(QM, [], {}, ['a', 'b'])).toEqual([])
    expect(computeBascules(QM, [rep('q1', null, 3), rep('q2', null, 3)], {}, ['a', 'b'])).toEqual([])
  })

  it('un seul candidat : aucune bascule', () => {
    expect(computeBascules(QM, RM, {}, ['a'])).toEqual([
      { theme_id: 't1', premier_actuel: 'a', seuil: null, sens: null, nouveau_premier: null },
      { theme_id: 't2', premier_actuel: 'a', seuil: null, sens: null, nouveau_premier: null },
    ])
  })

  it('premier dominant partout : aucune bascule', () => {
    const qs = [
      question('q1', 't1', [{ c: 'a', v: 2 }, { c: 'b', v: -2 }]),
      question('q2', 't2', [{ c: 'a', v: 1 }, { c: 'b', v: -1 }]),
    ]
    const bs = computeBascules(qs, [rep('q1', 2, 3), rep('q2', 1, 1)], {}, ['a', 'b'])
    expect(bs.every((b) => b.seuil === null && b.premier_actuel === 'a')).toBe(true)
  })

  it('aucun candidat positionné : tous null, premier au départage, aucune bascule', () => {
    const qs = [question('q1', 't1', []), question('q2', 't2', [{ c: 'a', v: null }])]
    const bs = computeBascules(qs, [rep('q1', 1, 3), rep('q2', 1, 3)], {}, ['b', 'a'])
    expect(bs.map((b) => [b.premier_actuel, b.seuil])).toEqual([['a', null], ['a', null]])
  })

  it('toutes importances à 0 : aucun poids ne change rien', () => {
    const bs = computeBascules(QM, [rep('q1', 2, 0), rep('q2', 2, 0)], { t1: 0.2 }, ['a', 'b'])
    expect(bs.every((b) => b.seuil === null)).toBe(true)
  })

  it('thème à importance nulle : pas de bascule sur ce thème', () => {
    const bs = computeBascules(QM, [rep('q1', 2, 1), rep('q2', 2, 0)], {}, ['a', 'b'])
    expect(bs.find((b) => b.theme_id === 't2')?.seuil).toBeNull()
  })

  it('score null au poids 0 : dès que le thème pèse, le candidat apparaît (seuil 0, hausse)', () => {
    // b n'est positionné que sur t2 (accord 1) ; a seulement sur t1 (accord 0,5).
    const qs = [
      question('q1', 't1', [{ c: 'a', v: 0 }]),
      question('q2', 't2', [{ c: 'b', v: 2 }]),
    ]
    const rs = [rep('q1', 2, 1), rep('q2', 2, 1)]
    const poids = { t1: 1, t2: 0 }
    const sc = computeScores(qs, rs, poids, ['a', 'b'])
    expect(sc[1].score).toBeNull()
    expect(premier(qs, rs, poids, ['a', 'b'])).toBe('a')
    const t2 = computeBascules(qs, rs, poids, ['a', 'b']).find((b) => b.theme_id === 't2')
    expect(t2).toEqual({ theme_id: 't2', premier_actuel: 'a', seuil: 0, sens: 'hausse', nouveau_premier: 'b' })
    // et dans l'autre sens : à t2 = 0,3, b est premier ; il ne cède qu'à t2 = 0 (score null).
    const t2b = computeBascules(qs, rs, { t1: 1, t2: 0.3 }, ['a', 'b']).find((b) => b.theme_id === 't2')
    expect(t2b).toEqual({ theme_id: 't2', premier_actuel: 'b', seuil: 0, sens: 'baisse', nouveau_premier: 'a' })
  })

  it('statut a_verifier : exclu par défaut, inclus si demandé (même règle que le score)', () => {
    const qs = [
      question('q1', 't1', [{ c: 'a', v: 2 }, { c: 'b', v: 0 }]),
      question('q2', 't2', [{ c: 'a', v: -2 }, { c: 'b', v: 2, s: 'a_verifier' }]),
    ]
    const sans = computeBascules(qs, RM, { t1: 1, t2: 0.4 }, ['a', 'b'])
    // Sans a_verifier, b n'est positionné que sur q1 (accord 0,5) : score_b = 0,5.
    // t2 varie : score_a = 1/(1+w) ≥ 0,5, égalité seulement en w = 1 où a gagne à la couverture.
    expect(sans.find((b) => b.theme_id === 't2')).toMatchObject({ premier_actuel: 'a', seuil: null })
    // t1 varie : score_a = v/(v+0,4) < 0,5 dès que v < 0,4.
    const t1 = sans.find((b) => b.theme_id === 't1')
    expect(t1).toMatchObject({ premier_actuel: 'a', sens: 'baisse', nouveau_premier: 'b' })
    expect(t1?.seuil).toBeCloseTo(0.4, 12)
    const avec = computeBascules(qs, RM, { t1: 1, t2: 0.4 }, ['a', 'b'], { statutsRetenus: ['verifie', 'a_verifier'] })
    expect(avec.find((b) => b.theme_id === 't2')?.seuil).toBeCloseTo(0.5, 12)
  })

  it('poids absent = 1 (bornes utilisées pour le poids actuel)', () => {
    const d = computeBasculesDetaillees(QM, RM, {}, ['a', 'b'])
    expect(d.map((x) => x.poids_actuel)).toEqual([1, 1])
  })

  it('un seul thème : son poids ne change pas le classement ; à 0, tous null → pas une bascule', () => {
    const qs = [question('q1', 't1', [{ c: 'a', v: 0 }, { c: 'b', v: 2 }, { c: 'c', v: -2 }])]
    const bs = computeBascules(qs, [rep('q1', 2, 1)], { t1: 0.5 }, ['a', 'b', 'c'])
    expect(bs).toEqual([{ theme_id: 't1', premier_actuel: 'b', seuil: null, sens: null, nouveau_premier: null }])
  })

  it('tous les scores null au poids actuel : dès que le thème pèse, un premier apparaît', () => {
    const qs = [question('q1', 't1', [{ c: 'a', v: 0 }, { c: 'b', v: 2 }])]
    const bs = computeBascules(qs, [rep('q1', 2, 1)], { t1: 0 }, ['a', 'b'])
    // au poids 0 : scores null, « premier » au départage = a ; au-delà de 0 : b.
    expect(bs).toEqual([{ theme_id: 't1', premier_actuel: 'a', seuil: 0, sens: 'hausse', nouveau_premier: 'b' }])
  })
})

describe('racinesDans01', () => {
  it('second degré, premier degré, aucune racine, identiquement nul', () => {
    expect(racinesDans01(1, -1, 0.21).sort()).toEqual([0.3, 0.7].map((x) => expect.closeTo(x, 12)))
    expect(racinesDans01(0, 2, -1)).toEqual([0.5])
    expect(racinesDans01(1, 0, 1)).toEqual([])
    expect(racinesDans01(0, 0, 0)).toEqual([])
    expect(racinesDans01(0, 0, 3)).toEqual([])
    expect(racinesDans01(1, -4, 3)).toEqual([1]) // racines 1 et 3
    expect(racinesDans01(1, -1, 0.25)[0]).toBeCloseTo(0.5, 12) // racine double
  })
})

// ---------------------------------------------------------------------------------------------
// Test de propriété : analytique vs balayage brute-force, sur données pseudo-aléatoires seedées.
// ---------------------------------------------------------------------------------------------

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
function mulberry32(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Cas {
  qs: Question[]
  rs: Reponse[]
  poids: PoidsThemes
  ids: string[]
  opts?: OptionsScore
}

function casAleatoire(rnd: () => number, echelle: Echelle = 'lineaire'): Cas {
  const entier = (n: number) => Math.floor(rnd() * n)
  const valeur = (): ValeurPosition => (entier(5) - 2) as ValeurPosition
  const nbThemes = 2 + entier(3)
  const nbQuestions = 3 + entier(7)
  const nbCandidats = 2 + entier(4)
  const ids = Array.from({ length: nbCandidats }, (_, i) => `c${i}`)
  const qs: Question[] = []
  const rs: Reponse[] = []
  for (let i = 0; i < nbQuestions; i++) {
    const positions: Pos[] = []
    for (const c of ids) {
      const x = rnd()
      if (x < 0.15) continue
      if (x < 0.25) positions.push({ c, v: null })
      else if (x < 0.33) positions.push({ c, v: valeur(), s: 'a_verifier' })
      else positions.push({ c, v: valeur() })
    }
    qs.push(question(`q${i}`, `t${entier(nbThemes)}`, positions))
    rs.push(rep(`q${i}`, rnd() < 0.12 ? null : valeur(), entier(4) as 0 | 1 | 2 | 3))
  }
  const poids: PoidsThemes = {}
  for (let t = 0; t < nbThemes; t++) {
    const x = rnd()
    if (x < 0.1) continue // absent = 1
    poids[`t${t}`] = x < 0.2 ? 0 : x < 0.3 ? 1 : Math.round(rnd() * 100) / 100
  }
  const opts: OptionsScore | undefined = rnd() < 0.3 ? { statutsRetenus: ['verifie', 'a_verifier'] } : undefined
  // L'échelle ne consomme pas de tirage : les cas linéaires restent identiques.
  if (echelle === 'lineaire') return { qs, rs, poids, ids, opts }
  return { qs, rs, poids, ids, opts: { ...opts, echelle } }
}

const PAS = 1 / 2000

/** Balayage : premier changement de premier rencontré en partant de w0, dans un sens. */
function balayage(c: Cas, theme: string, w0: number, p0: string, sens: 1 | -1): { g: number; prev: number; p: string } | null {
  let prev = w0
  const k0 = sens === 1 ? Math.floor(w0 / PAS) + 1 : Math.ceil(w0 / PAS) - 1
  for (let k = k0; sens === 1 ? k * PAS <= 1 + 1e-12 : k * PAS >= -1e-12; k += sens) {
    const w = Math.min(1, Math.max(0, k * PAS))
    if (Math.abs(w - w0) < 1e-12) continue
    const tete = classer(computeScores(c.qs, c.rs, { ...c.poids, [theme]: w }, c.ids, c.opts))[0]
    // un « premier » sans score (tous null) n'est pas une bascule
    const p = tete && tete.score !== null ? tete.candidat_id : null
    if (p !== p0 && p !== null) return { g: w, prev, p }
    prev = w
  }
  return null
}

describe.each(['lineaire', 'camp'] as const)('computeBascules — propriété : analytique = balayage fin (échelle %s)', (echelle) => {
  it('coefficients cohérents avec computeScores', () => {
    const rnd = mulberry32(12345)
    for (let n = 0; n < 200; n++) {
      const c = casAleatoire(rnd, echelle)
      const themes = [...new Set(c.qs.map((q) => q.theme_id))]
      const theme = themes[Math.floor(rnd() * themes.length)]
      const w = rnd()
      const ks = coefficients(c.qs, c.rs, c.poids, c.ids, theme, c.opts)
      const sc = computeScores(c.qs, c.rs, { ...c.poids, [theme]: w }, c.ids, c.opts)
      ks.forEach((k, i) => {
        const attendu = sc[i].score
        const obtenu = scoreEn(k, w)
        if (attendu === null) expect(obtenu).toBeNull()
        else expect(obtenu).toBeCloseTo(attendu, 10)
        expect(k.couverture).toBeCloseTo(sc[i].couverture, 12)
      })
    }
  })

  it('seuils et nouveaux premiers identiques au balayage (300 cas seedés)', () => {
    const rnd = mulberry32(20270)
    let avecBascule = 0
    let comparaisons = 0
    for (let n = 0; n < 300; n++) {
      const c = casAleatoire(rnd, echelle)
      const p0 = premier(c.qs, c.rs, c.poids, c.ids, c.opts)
      const detail = computeBasculesDetaillees(c.qs, c.rs, c.poids, c.ids, c.opts)
      const resume = computeBascules(c.qs, c.rs, c.poids, c.ids, c.opts)
      expect(resume).toHaveLength(detail.length)
      for (let i = 0; i < detail.length; i++) {
        const d = detail[i]
        expect(d.premier_actuel).toBe(p0)
        expect(resume[i].premier_actuel).toBe(p0)
        for (const sens of [1, -1] as const) {
          const analytique = sens === 1 ? d.hausse : d.baisse
          const brut = balayage(c, d.theme_id, d.poids_actuel, d.premier_actuel, sens)
          comparaisons++
          if (brut === null) {
            expect(analytique, `cas ${n} thème ${d.theme_id} sens ${sens}`).toBeNull()
            continue
          }
          avecBascule++
          expect(analytique, `cas ${n} thème ${d.theme_id} sens ${sens}`).not.toBeNull()
          if (!analytique) continue
          // Le seuil exact est entre le dernier point inchangé et le premier point changé du balayage.
          const [lo, hi] = sens === 1 ? [brut.prev, brut.g] : [brut.g, brut.prev]
          expect(analytique.seuil).toBeGreaterThanOrEqual(lo - 1e-9)
          expect(analytique.seuil).toBeLessThanOrEqual(hi + 1e-9)
          expect(analytique.nouveau_premier, `cas ${n} thème ${d.theme_id} sens ${sens}`).toBe(brut.p)
        }
        // Le résumé retient la bascule la plus proche.
        const r = resume[i]
        const dh = d.hausse ? d.hausse.seuil - d.poids_actuel : Infinity
        const db = d.baisse ? d.poids_actuel - d.baisse.seuil : Infinity
        if (dh === Infinity && db === Infinity) expect(r.seuil).toBeNull()
        else {
          expect(r.sens).toBe(dh <= db ? 'hausse' : 'baisse')
          expect(r.seuil).toBe(dh <= db ? d.hausse?.seuil : d.baisse?.seuil)
        }
      }
    }
    // garde-fou : le jeu aléatoire produit bien des bascules à vérifier
    expect(comparaisons).toBeGreaterThan(500)
    expect(avecBascule).toBeGreaterThan(50)
    // Balayage fin sur 300 cas : délai explicite (le délai par défaut de 5 s est trop juste sous charge).
  }, 60_000)

  it('la plage annoncée par la phrase est vraie partout, 0 % et 100 % compris (400 cas seedés)', () => {
    const rnd = mulberry32(4242)
    let verifiees = 0
    for (let n = 0; n < 400; n++) {
      const c = casAleatoire(rnd, echelle)
      for (const b of computeBascules(c.qs, c.rs, c.poids, c.ids, c.opts)) {
        const plage = plageBascule(b)
        if (!plage) continue
        // pas de 0,5 % : couvre les crans du curseur (5 %), 0 et 100.
        for (let k = 0; k <= 200; k++) {
          const pc = k / 2
          const dedans = (pc > plage.min || (plage.minInclus && pc === plage.min)) && (pc < plage.max || (plage.maxInclus && pc === plage.max))
          if (!dedans) continue
          const tete = classer(computeScores(c.qs, c.rs, { ...c.poids, [b.theme_id]: pc / 100 }, c.ids, c.opts))[0]
          expect(tete?.score, `cas ${n} thème ${b.theme_id} à ${pc} %`).not.toBeNull()
          expect(tete?.candidat_id, `cas ${n} thème ${b.theme_id} à ${pc} %`).toBe(b.nouveau_premier)
          verifiees++
        }
      }
    }
    expect(verifiees).toBeGreaterThan(1000)
  }, 60_000)

  it('cas signalé : en baisse, à 0 % le nouveau premier n’a plus de score → la plage exclut 0 %', () => {
    // q0 (t0) : a +1, b +2 ; q1 (t2) : seul a, +2. Joueur : q0 = +1 (importance 3), q1 = 0 (importance 1).
    const qs = [
      question('q0', 't0', [{ c: 'a', v: 1 }, { c: 'b', v: 2 }]),
      question('q1', 't2', [{ c: 'a', v: 2 }]),
    ]
    const rs = [rep('q0', 1, 3), rep('q1', 0, 1)]
    const poids = { t0: 0.4, t2: 0.5 }
    const t0 = computeBascules(qs, rs, poids, ['a', 'b']).find((x) => x.theme_id === 't0')!
    expect(t0).toMatchObject({ premier_actuel: 'a', sens: 'baisse', nouveau_premier: 'b', limite: 0 })
    expect(premier(qs, rs, { ...poids, t0: 0 }, ['a', 'b'])).toBe('a')
    expect(plageBascule(t0)).toMatchObject({ min: 0, minInclus: false })
  })
})
