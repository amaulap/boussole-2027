// @vitest-environment jsdom
import { insecables } from '../util/lexique'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { content } from '../content/load'
import { store } from '../state/store'
import Journal from './Journal'

// Contenu FACTICE des fixtures (jamais le vrai dossier /content).
vi.mock('../content/load', () => import('../test/contenuFactice'))

beforeEach(() => store.toutEffacer())
afterEach(() => {
  cleanup()
  store.toutEffacer()
})

describe('Journal', () => {
  it('vide : message', () => {
    render(<Journal />)
    expect(screen.getByRole('status').textContent).toMatch(/journal est vide/)
  })

  it('affiche les changements d’avis avec libellés lisibles et déclencheur', () => {
    const q = content.questions[0]
    store.repondre({ question_id: q.id, position: -1, importance: 1 })
    store.repondre({ question_id: q.id, position: 2, importance: 3 }, 'avocat_du_diable')
    render(<Journal />)
    const entrees = document.querySelectorAll('.journal-entree')
    expect(entrees.length).toBe(1) // la première réponse est masquée par défaut
    const t = entrees[0].textContent ?? ''
    expect(t).toContain(insecables(q.intitule))
    expect(t).toContain('Plutôt contre (importance faible)')
    expect(t).toContain('Fortement pour (importance forte)')
    expect(t).toContain('Avocat du diable')
    fireEvent.click(screen.getByLabelText(/premières réponses/))
    expect(document.querySelectorAll('.journal-entree').length).toBe(2)
  })

  it('filtre par thème', () => {
    const [q1, q2] = content.questions.filter((q, i, arr) => arr.findIndex((x) => x.theme_id === q.theme_id) === i)
    for (const q of [q1, q2]) {
      store.repondre({ question_id: q.id, position: 0, importance: 2 })
      store.repondre({ question_id: q.id, position: null, importance: 2 }, 'coherence')
    }
    render(<Journal />)
    expect(document.querySelectorAll('.journal-entree').length).toBe(2)
    fireEvent.change(screen.getByLabelText('Thème'), { target: { value: q1.theme_id } })
    const restantes = document.querySelectorAll('.journal-entree')
    expect(restantes.length).toBe(1)
    expect(restantes[0].textContent).toContain(insecables(q1.intitule))
    expect(restantes[0].textContent).toContain('Je ne sais pas')
  })

  it('seulement des premières réponses : message dédié', () => {
    store.repondre({ question_id: content.questions[0].id, position: 1, importance: 2 })
    render(<Journal />)
    expect(screen.getByRole('status').textContent).toMatch(/Aucun changement d’avis/)
  })
})
