// @vitest-environment jsdom
/**
 * Test d'intégration de la coquille : chaque route se rend sans erreur, avec le bandeau FACTICE,
 * sans aucune requête réseau, et sans afficher de nom de candidat avant la révélation.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import { content } from './content/load'
import { parseHash } from './router'
import { store } from './state/store'
import App from './App'

// Contenu FACTICE des fixtures (jamais le vrai dossier /content).
vi.mock('./content/load', () => import('./test/contenuFactice'))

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

const fetchEspion = vi.fn()
beforeEach(() => {
  store.toutEffacer()
  fetchEspion.mockReset()
  vi.stubGlobal('fetch', fetchEspion)
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  window.location.hash = ''
})

const nomsCandidats = content.candidats.map((c) => c.nom)
const q = content.questions[0]
const routes = ['#/', '#/carte', `#/question/${q.id}`, '#/resultats', '#/methode', '#/limites', '#/journal', '#/parametres']

describe('App', () => {
  it('ouvre la carte des quêtes sur le thème touché à l’accueil', () => {
    const vus: string[] = []
    const avant = Element.prototype.scrollIntoView
    Element.prototype.scrollIntoView = function () { vus.push(this.id) }
    try {
      window.location.hash = '#/'
      render(<App />)
      const theme = content.themes[content.themes.length - 1]
      const lien = document.querySelector<HTMLAnchorElement>(`.tuiles [data-theme="${theme.id}"] a`)!
      expect(lien.getAttribute('href')).toBe(`#/carte/${theme.id}`)
      act(() => {
        window.location.hash = lien.getAttribute('href')!
        window.dispatchEvent(new HashChangeEvent('hashchange'))
      })
      expect(vus).toEqual([`quete-${theme.id}`])
      expect(document.activeElement?.id).toBe(`quete-${theme.id}`)
    } finally {
      Element.prototype.scrollIntoView = avant
    }
  })

  it.each(routes)('rend %s sans réseau, avec le bandeau FACTICE et sans nom de candidat', (hash) => {
    window.location.hash = hash
    render(<App />)
    expect(screen.getAllByRole('heading', { level: 1 }).length).toBeGreaterThan(0)
    // bandeau permanent : une note, pas une alerte (une alerte serait réannoncée / interromprait la lecture)
    const bandeau = document.querySelector('.bandeau-factice')!
    expect(bandeau.getAttribute('role')).toBe('note')
    expect(bandeau.textContent).toMatch(/FACTICE/)
    expect(screen.queryByRole('alert')).toBeNull()
    const texte = document.body.textContent ?? ''
    for (const n of nomsCandidats) expect(texte).not.toContain(n)
    expect(fetchEspion).not.toHaveBeenCalled()
  })

  it('passe l’identifiant de la route à QuestionFlow', () => {
    window.location.hash = `#/question/${q.id}`
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: (n) => n.replace(/\u00a0/g, ' ') === q.intitule })).toBeTruthy()
  })

  it('les noms n’apparaissent qu’après la révélation', () => {
    for (const x of content.questions) store.repondre({ question_id: x.id, position: 1, importance: 2 })
    window.location.hash = '#/resultats'
    render(<App />)
    expect(document.body.textContent).not.toContain(nomsCandidats[0])
    act(() => store.setRevele(true))
    const texte = document.body.textContent ?? ''
    expect(nomsCandidats.some((n) => texte.includes(n))).toBe(true)
  })

  it('lien de l’écran courant marqué aria-current="page" ; titre de l’onglet par écran', () => {
    window.location.hash = '#/methode'
    render(<App />)
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' })
    const courants = nav.querySelectorAll('a[aria-current="page"]')
    expect(courants).toHaveLength(1)
    expect(courants[0].textContent).toBe('Méthode')
    expect(document.title).toMatch(/^Méthode — Boussole 2027$/)
  })

  it('changement d’écran : retour en haut et focus sur le titre du nouvel écran', () => {
    const scroll = vi.fn()
    window.scrollTo = scroll as unknown as typeof window.scrollTo
    window.location.hash = '#/carte'
    render(<App />)
    act(() => {
      window.location.hash = '#/limites'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(scroll).toHaveBeenCalledWith(0, 0)
    expect(document.activeElement?.tagName).toBe('H1')
    expect(document.title).toMatch(/^Limites/)
    window.scrollTo = () => {}
  })

  it('hash mal encodé : pas de plantage, « Question introuvable »', () => {
    expect(parseHash('#/question/%E0')).toEqual({ nom: 'question', id: '%E0' })
    expect(parseHash('#/question/%')).toEqual({ nom: 'question', id: '%' })
    window.location.hash = '#/question/%E0'
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: 'Question introuvable' })).toBeTruthy()
  })
})
