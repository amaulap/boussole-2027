// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { content } from '../content/load'
import type { Bascule } from '../engine/types'
import { store } from '../state/store'
import Resultats from './Resultats'
import { phraseBascule } from '../util/bascule'

// Contenu FACTICE des fixtures (jamais le vrai dossier /content).
vi.mock('../content/load', () => import('../test/contenuFactice'))

// Le composant de sources est écrit par ailleurs : on le remplace par un bouchon neutre.
vi.mock('../components/SourcesDepliables', () => ({
  default: ({ ids }: { ids: string[] }) => <div data-testid="sources">{ids.join(',')}</div>,
}))

const noms = () => content.candidats.map((c) => c.nom)

function repondreATout() {
  for (const q of content.questions) store.repondre({ question_id: q.id, position: 2, importance: 2 })
}

beforeEach(() => {
  store.toutEffacer()
})
afterEach(() => {
  cleanup()
  store.toutEffacer()
})

describe('Résultats', () => {
  it('sans réponse : message et lien vers les quêtes, aucun nom', () => {
    render(<Resultats />)
    expect(screen.getByRole('link', { name: /quêtes/i }).getAttribute('href')).toBe('#/carte')
    for (const n of noms()) expect(document.body.textContent).not.toContain(n)
  })

  it('« je ne sais pas » seul ne suffit pas à afficher un classement', () => {
    store.repondre({ question_id: content.questions[0].id, position: null, importance: 2 })
    store.setRevele(true)
    render(<Resultats />)
    expect(screen.getByRole('status').textContent).toMatch(/aucune question/)
    for (const n of noms()) expect(document.body.textContent).not.toContain(n)
  })

  it('avant révélation : aucun nom de candidat ou de parti dans le DOM, nombre de questions affiché', () => {
    repondreATout()
    render(<Resultats />)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/lever l’anonymat/)
    expect(document.body.textContent).toContain(`${content.questions.length} question`)
    for (const n of noms()) expect(document.body.textContent).not.toContain(n)
    fireEvent.click(screen.getByRole('button', { name: /lever l’anonymat/i }))
    expect(store.get().revele).toBe(true)
  })

  it('après révélation : noms, score et couverture côte à côte', () => {
    repondreATout()
    store.setRevele(true)
    render(<Resultats />)
    const fiches = document.querySelectorAll('.fiche')
    expect(fiches.length).toBe(content.candidats.length)
    for (const n of noms()) expect(document.body.textContent).toContain(n)
    for (const f of fiches) {
      const chiffres = f.querySelector('.chiffres')!
      expect(chiffres.textContent).toMatch(/Score/)
      expect(chiffres.textContent).toMatch(/Couverture/)
      expect(chiffres.textContent).toMatch(/%/)
    }
    expect(screen.getByRole('link', { name: /toute la méthode/i }).getAttribute('href')).toBe('#/methode')
    expect(document.querySelector('a[href="#/limites"]')).not.toBeNull()
  })

  it('un parti sans aucune position affiche un avertissement de couverture', () => {
    repondreATout()
    store.setRevele(true)
    render(<Resultats />)
    // Le parti factice n'a aucune position dans le contenu factice : couverture 0 %.
    const sansPosition = content.candidats.filter(
      (c) => !content.questions.some((q) => q.positions.some((p) => p.candidat_id === c.id && p.statut === 'verifie')),
    )
    expect(document.querySelectorAll('.avertissement').length).toBeGreaterThanOrEqual(sansPosition.length)
  })

  it('le bouton « remettre les poids à égalité » remet les poids et les curseurs à 100 %', () => {
    repondreATout()
    store.setRevele(true)
    const theme = content.themes[0]
    store.setPoids(theme.id, 0.2)
    render(<Resultats />)
    const curseur = screen.getByLabelText(new RegExp(theme.titre)) as HTMLInputElement
    expect(curseur.value).toBe('20')
    fireEvent.change(curseur, { target: { value: '40' } })
    expect(store.get().poids[theme.id]).toBeCloseTo(0.4)
    fireEvent.click(screen.getByRole('button', { name: /remettre les poids à égalité/i }))
    expect(store.get().poids).toEqual({})
    expect((screen.getByLabelText(new RegExp(theme.titre)) as HTMLInputElement).value).toBe('100')
  })

  it('« remettre l’anonymat » masque de nouveau les noms', () => {
    repondreATout()
    store.setRevele(true)
    render(<Resultats />)
    fireEvent.click(screen.getByRole('button', { name: /remettre l’anonymat/i }))
    expect(store.get().revele).toBe(false)
    for (const n of noms()) expect(document.body.textContent).not.toContain(n)
  })
})

describe('Résultats — neutralité et transparence', () => {
  it('candidats et partis sont classés dans deux listes séparées', () => {
    repondreATout()
    store.setRevele(true)
    render(<Resultats />)
    const listes = document.querySelectorAll('ol.classement')
    expect(listes.length).toBe(2)
    for (const c of content.candidats) {
      const liste = [...listes].find((l) => [...l.querySelectorAll('.fiche h4')].some((h) => h.textContent === c.nom))
      const titre = liste?.closest('section')?.querySelector('h3')?.textContent ?? ''
      expect(titre, c.id).toMatch(c.type === 'parti' ? /Partis/ : /Candidats/)
    }
  })

  it('réponses à des questions retirées du contenu : ignorées et signalées', () => {
    store.repondre({ question_id: 'question_retiree_du_contenu', position: 1, importance: 2 })
    render(<Resultats />)
    expect(screen.getByRole('status').textContent).toMatch(/aucune question/)
    expect(document.body.textContent).toMatch(/questions retirées du contenu/)
  })

  it('détail par question : « à vérifier » et « non positionné » sont distingués', () => {
    repondreATout()
    store.setRevele(true)
    render(<Resultats />)
    const texte = document.body.textContent ?? ''
    expect(content.questions.some((q) => q.positions.some((p) => p.statut === 'a_verifier'))).toBe(true)
    expect(texte).toMatch(/Position à vérifier/)
    expect(texte).toMatch(/Non positionné·e sur cette question/)
  })

  it('vote réel et promesse pour un même parti : le vote est affiché à part comme position passée', () => {
    repondreATout()
    store.setRevele(true)
    render(<Resultats />)
    expect(document.querySelectorAll('.dq-vote-passe').length).toBeGreaterThan(0)
  })

  it('tous les thèmes répondus à 0 % : aucun « premier » désigné par le test de bascule', () => {
    repondreATout()
    store.setRevele(true)
    for (const t of content.themes) store.setPoids(t.id, 0)
    render(<Resultats />)
    const bascule = document.querySelector('section.bascule')!
    expect(bascule.textContent).toMatch(/Aucun score n’est calculable avec ces poids/)
    expect(bascule.textContent).not.toMatch(/passe devant/)
  })

  it('la liste des bascules n’est pas une région live (pas de relecture à chaque cran de curseur)', () => {
    repondreATout()
    store.setRevele(true)
    render(<Resultats />)
    expect(document.querySelector('section.bascule [aria-live]')).toBeNull()
  })
})

describe('phraseBascule', () => {
  const nom = (id: string) => id.toUpperCase()
  const b = (x: Partial<Bascule>): Bascule => ({
    theme_id: 't', premier_actuel: 'y', seuil: null, sens: null, nouveau_premier: null, ...x,
  })
  it('hausse : arrondi au-dessus pour rester vrai', () => {
    expect(phraseBascule(b({ seuil: 0.342, sens: 'hausse', nouveau_premier: 'x' }), 'Énergie', nom))
      .toBe('Si le thème « Énergie » compte pour plus de 35 %, X passe devant Y.')
  })
  it('baisse : arrondi au-dessous', () => {
    expect(phraseBascule(b({ seuil: 0.348, sens: 'baisse', nouveau_premier: 'x' }), 'Justice', nom))
      .toBe('Si le thème « Justice » compte pour moins de 34 %, X passe devant Y.')
  })
  it('baisse qui ne tient pas jusqu’à 0 % : la phrase donne les deux bornes, arrondies vers l’intérieur', () => {
    expect(phraseBascule(b({ seuil: 0.16, sens: 'baisse', nouveau_premier: 'x', limite: 0 }), 'Justice', nom))
      .toBe('Si le thème « Justice » compte pour plus de 0 % et moins de 16 %, X passe devant Y.')
    expect(phraseBascule(b({ seuil: 0.5, sens: 'hausse', nouveau_premier: 'x', limite: 0.723 }), 'Énergie', nom))
      .toBe('Si le thème « Énergie » compte pour plus de 50 % et moins de 72 %, X passe devant Y.')
  })
  it('plage étroite : décimales ; plage vide : pas de seuil annoncé', () => {
    expect(phraseBascule(b({ seuil: 0.1512, sens: 'hausse', nouveau_premier: 'x', limite: 0.1588 }), 'Énergie', nom))
      .toBe('Si le thème « Énergie » compte pour plus de 15,2 % et moins de 15,8 %, X passe devant Y.')
    expect(phraseBascule(b({ seuil: 0.4, sens: 'hausse', nouveau_premier: 'x', limite: 0.4 }), 'Énergie', nom))
      .toMatch(/poids très précis/)
  })
  it('aucune bascule', () => {
    const p = phraseBascule(b({}), 'Finances', nom)
    expect(p).toMatch(/aucun poids de ce thème ne change le premier/)
    expect(p.split(' : ')).toHaveLength(2)
  })
})
