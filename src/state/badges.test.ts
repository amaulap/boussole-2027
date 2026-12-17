import { describe, expect, it } from 'vitest'
import type { Indicateur, Question, Theme } from '../content/schemas'
import { etatInitial, type EtatJoueur } from './store'
import { BADGE, calculerBadges, decrireBadge, sourcesDeLaQuestion, type ContenuBadges } from './badges'

// Contenu de test, sans aucune donnée réelle.
const theme = (id: string, ordre: number): Theme => ({ id, titre: `Thème ${id}`, description: 'test', icone: '•', ordre })
const question = (id: string, theme_id: string, extra: Partial<Question> = {}): Question => ({
  id,
  theme_id,
  intitule: `Question ${id} ?`,
  contexte: 'test',
  indicateurs: [],
  question_estimation: null,
  arguments_pour: [
    { texte: 'p1', nature: 'fait', source_ids: [`${id}_s1`] },
    { texte: 'p2', nature: 'valeur', source_ids: [] },
  ],
  arguments_contre: [
    { texte: 'c1', nature: 'projection', source_ids: [`${id}_s2`] },
    { texte: 'c2', nature: 'valeur', source_ids: [] },
  ],
  consensus_experts: 'non_applicable',
  consensus_note: '',
  consensus_source_ids: [],
  cout_estime: null,
  arbitrage_avec: [],
  positions: [
    {
      candidat_id: 'cand',
      valeur: 2,
      origine: 'programme',
      via_parti: false,
      proposition_anonymisee: 'x',
      source_ids: ['source_de_position'],
      date: '2026-01-01',
      statut: 'verifie',
    },
  ],
  date_maj: '2026-01-01',
  ...extra,
})
const indicateur: Indicateur = {
  id: 'ind',
  titre: 'Indicateur test',
  unite: 'u',
  serie: [{ periode: 'p', valeur: 1 }],
  source_ids: ['ind_s'],
  nature: 'fait',
  note_methodo: 'test',
  comparaisons_ue: [{ pays: 'DE', valeur: 1, periode: 'p', source_id: 'ind_ue' }],
}

const contenu: ContenuBadges = {
  themes: [theme('t2', 2), theme('t1', 1), theme('vide', 3)],
  questions: [
    question('q1', 't1', { indicateurs: ['ind'], question_estimation: { indicateur_id: 'ind', enonce: '?' } }),
    question('q2', 't1'),
    question('q3', 't2'),
  ],
  indicateurs: [indicateur],
}

const etat = (patch: Partial<EtatJoueur> = {}): EtatJoueur => ({ ...etatInitial(), ...patch })
const rep = (question_id: string, position: -2 | -1 | 0 | 1 | 2 | null) => ({ question_id, position, importance: 1 as const })

describe('calculerBadges', () => {
  it('aucun badge pour un état vierge', () => {
    expect(calculerBadges(etat(), contenu)).toEqual([])
  })

  it('thème terminé : « je ne sais pas » compte comme vu', () => {
    const b = calculerBadges(etat({ reponses: { q1: rep('q1', null), q2: rep('q2', -2) } }), contenu)
    expect(b).toContain(BADGE.premiere_reponse)
    expect(b).toContain(BADGE.theme_termine + 't1')
    expect(b).not.toContain(BADGE.theme_termine + 't2')
    expect(b).not.toContain(BADGE.toutes_quetes)
  })

  it('tour complet quand toutes les quêtes non vides sont terminées (thème sans question ignoré)', () => {
    const b = calculerBadges(etat({ reponses: { q1: rep('q1', 1), q2: rep('q2', 0), q3: rep('q3', null) } }), contenu)
    expect(b).toContain(BADGE.toutes_quetes)
    expect(b).not.toContain(BADGE.theme_termine + 'vide')
  })

  it('le badge ne dépend jamais du contenu de l’opinion', () => {
    const ids = ['q1', 'q2', 'q3']
    const valeurs = [-2, -1, 0, 1, 2, null] as const
    const resultats = valeurs.map((v) =>
      calculerBadges(etat({ reponses: Object.fromEntries(ids.map((id) => [id, rep(id, v)])) }), contenu),
    )
    for (const r of resultats) expect(r).toEqual(resultats[0])
  })

  it('sources de la question : indicateurs + comparaisons + arguments, sans les sources des positions', () => {
    const s = sourcesDeLaQuestion(contenu.questions[0], contenu)
    expect(s.sort()).toEqual(['ind_s', 'ind_ue', 'q1_s1', 'q1_s2'])
    expect(s).not.toContain('source_de_position')
  })

  it('toutes les sources d’une question consultées', () => {
    const partiel = calculerBadges(etat({ sources_consultees: ['ind_s', 'q1_s1', 'q1_s2'] }), contenu)
    expect(partiel).not.toContain(BADGE.sources_question + 'q1')
    const complet = calculerBadges(etat({ sources_consultees: ['ind_s', 'ind_ue', 'q1_s1', 'q1_s2'] }), contenu)
    expect(complet).toContain(BADGE.sources_question + 'q1')
  })

  it('mini-jeux : tous faits, quel que soit l’écart', () => {
    const est = { question_id: 'q1', indicateur_id: 'ind', valeur_devinee: 999, valeur_reelle: 1 }
    expect(calculerBadges(etat({ estimations: { q1: est } }), contenu)).toContain(BADGE.estimations_toutes)
  })

  it('pas de badge mini-jeu s’il n’existe aucun mini-jeu', () => {
    const sans = { ...contenu, questions: contenu.questions.map((q) => ({ ...q, question_estimation: null })) }
    expect(calculerBadges(etat(), sans)).not.toContain(BADGE.estimations_toutes)
  })

  it('journal : première réponse ≠ changement d’avis ; changement avec déclencheur', () => {
    const premiere = { date: 'd', question_id: 'q1', avant: null, apres: { position: 1 as const, importance: 1 } }
    expect(calculerBadges(etat({ journal: [premiere] }), contenu)).not.toContain(BADGE.changement_avis)

    const importanceSeule = { date: 'd', question_id: 'q1', avant: { position: 1 as const, importance: 1 }, apres: { position: 1 as const, importance: 3 } }
    expect(calculerBadges(etat({ journal: [importanceSeule] }), contenu)).not.toContain(BADGE.changement_avis)

    const change = { date: 'd', question_id: 'q1', avant: { position: 1 as const, importance: 1 }, apres: { position: -1 as const, importance: 1 } }
    const b1 = calculerBadges(etat({ journal: [change] }), contenu)
    expect(b1).toContain(BADGE.changement_avis)
    expect(b1).not.toContain(BADGE.changement_apres_argument)

    const b2 = calculerBadges(etat({ journal: [{ ...change, declencheur: 'avocat_du_diable' }] }), contenu)
    expect(b2).toContain(BADGE.changement_apres_argument)
  })
})

describe('decrireBadge', () => {
  it('donne un libellé à chaque badge calculable', () => {
    const tout = etat({
      reponses: { q1: rep('q1', 1), q2: rep('q2', 0), q3: rep('q3', null) },
      sources_consultees: ['ind_s', 'ind_ue', 'q1_s1', 'q1_s2'],
      estimations: { q1: { question_id: 'q1', indicateur_id: 'ind', valeur_devinee: 1, valeur_reelle: 1 } },
      journal: [{ date: 'd', question_id: 'q1', avant: { position: 1, importance: 1 }, apres: { position: 0, importance: 1 }, declencheur: 'x' }],
    })
    const ids = calculerBadges(tout, contenu)
    expect(ids.length).toBeGreaterThanOrEqual(7)
    for (const id of ids) expect(decrireBadge(id, contenu)?.titre).toBeTruthy()
  })

  it('renvoie null pour un id inconnu', () => {
    expect(decrireBadge('inconnu', contenu)).toBeNull()
    expect(decrireBadge(BADGE.theme_termine + 'disparu', contenu)).toBeNull()
  })
})
