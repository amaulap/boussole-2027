// @vitest-environment jsdom
/**
 * L'app doit se rendre correctement avec un contenu VIDE ou PARTIEL (contenu réel en cours de rédaction) :
 * aucun plantage, aucun bandeau FACTICE sans contenu factice, et « donnée non disponible » quand
 * l'indicateur de référence budgétaire manque. Le contenu est construit à partir des fixtures factices.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import type { RawContent } from './content/parse'
import { store } from './state/store'
import App from './App'

/** Variante choisie par chaque test via vi.doMock + import dynamique (le module est rechargé à chaque fois). */
type Variante = 'vide' | 'partiel'

async function construire(variante: Variante) {
  const { construireContenu } = await vi.importActual<typeof import('./content/contexte')>('./content/contexte')
  if (variante === 'vide') {
    const vide: RawContent = { themes: [], candidats: [], sources: {}, indicateurs: {}, questions: {} }
    return construireContenu(vide)
  }
  const { brutFactice } = await vi.importActual<typeof import('./test/contenuFactice')>('./test/contenuFactice')
  const b = brutFactice()
  const qs = b.questions as Record<string, Record<string, unknown>>
  // thème « justice » sans aucune question
  for (const k of Object.keys(qs)) if (qs[k].theme_id === 'justice') delete qs[k]
  // question sans indicateur (ni estimation)
  const f1 = qs['questions/factice_finances_1.json']
  f1.indicateurs = []
  f1.question_estimation = null
  // aucun indicateur de référence budgétaire
  delete (b.indicateurs as Record<string, unknown>)['indicateurs/factice_reference_budget_etat.json']
  return construireContenu(b)
}

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver
  }
  window.scrollTo = () => {}
})
beforeEach(() => {
  store.toutEffacer()
  vi.resetModules()
})
afterEach(() => {
  cleanup()
  vi.doUnmock('./content/load')
  window.location.hash = ''
})

async function chargerApp(variante: Variante) {
  const contenu = await construire(variante)
  vi.doMock('./content/load', () => contenu)
  const { default: AppVariante } = (await import('./App')) as { default: typeof App }
  const { store: storeVariante } = await import('./state/store')
  return { contenu, AppVariante, storeVariante }
}

const routesFixes = ['#/', '#/carte', '#/question/inexistante', '#/resultats', '#/methode', '#/limites', '#/journal', '#/parametres']

describe('contenu vide', () => {
  it.each(routesFixes)('rend %s sans erreur et sans bandeau FACTICE', async (hash) => {
    const { contenu, AppVariante } = await chargerApp('vide')
    expect(contenu.contientFactice).toBe(false)
    window.location.hash = hash
    render(<AppVariante />)
    expect(screen.getAllByRole('heading', { level: 1 }).length).toBeGreaterThan(0)
    expect(document.querySelector('.bandeau-factice')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('contenu partiel', () => {
  it('thème sans question, question sans indicateur, sans référence budgétaire : toutes les routes se rendent', async () => {
    const { contenu, AppVariante, storeVariante } = await chargerApp('partiel')
    expect(contenu.themeParId.has('justice')).toBe(true)
    expect(contenu.questionsDuTheme('justice')).toEqual([])
    expect(contenu.indicateurParId.has('factice_reference_budget_etat')).toBe(false)
    // le joueur soutient toutes les mesures (dont celles qui ont un coût estimé)
    for (const q of contenu.content.questions) storeVariante.repondre({ question_id: q.id, position: 2, importance: 2 })
    const routes = [...routesFixes, ...contenu.content.questions.map((q) => `#/question/${q.id}`)]
    for (const hash of routes) {
      window.location.hash = hash
      const { unmount } = render(<AppVariante />)
      expect(screen.getAllByRole('heading', { level: 1 }).length, hash).toBeGreaterThan(0)
      expect(screen.queryByRole('alert'), hash).toBeNull()
      unmount()
    }
  })

  it('enveloppe budgétaire sans indicateur de référence : « donnée non disponible »', async () => {
    const { contenu, AppVariante, storeVariante } = await chargerApp('partiel')
    const chiffree = contenu.content.questions.find((q) => q.cout_estime)!
    storeVariante.repondre({ question_id: chiffree.id, position: 2, importance: 2 })
    window.location.hash = `#/question/${chiffree.id}`
    render(<AppVariante />)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Enveloppe budgétaire' })).toBeTruthy()
    expect(document.querySelector('.donnee-indisponible')?.textContent).toMatch(/Donnée non disponible/)
  })

  it('résultats après révélation : se rendent avec un thème sans question', async () => {
    const { contenu, AppVariante, storeVariante } = await chargerApp('partiel')
    for (const q of contenu.content.questions) storeVariante.repondre({ question_id: q.id, position: 2, importance: 2 })
    window.location.hash = '#/resultats'
    render(<AppVariante />)
    act(() => storeVariante.setRevele(true))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getAllByRole('heading', { level: 1 }).length).toBeGreaterThan(0)
  })

  it('question sans indicateur : la page de la question se rend', async () => {
    const { AppVariante } = await chargerApp('partiel')
    window.location.hash = '#/question/factice_finances_1'
    render(<AppVariante />)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getAllByRole('heading', { level: 1 })[0].textContent).toContain('FACTICE')
  })
})
