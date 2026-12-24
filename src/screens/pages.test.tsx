// @vitest-environment jsdom
import { insecables } from '../util/lexique'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { content } from '../content/load'
import { STORAGE_KEY, store } from '../state/store'
import { BADGE } from '../state/badges'
import Accueil from './Accueil'
import Carte from './Carte'
import Methode from './Methode'
import Limites from './Limites'
import Parametres from './Parametres'

// Contenu FACTICE des fixtures (jamais le vrai dossier /content).
vi.mock('../content/load', () => import('../test/contenuFactice'))

const fetchEspion = vi.fn()

beforeEach(() => {
  act(() => store.toutEffacer())
  fetchEspion.mockReset()
  vi.stubGlobal('fetch', fetchEspion)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('rendu des pages', () => {
  it.each([
    ['Accueil', Accueil, 'Boussole 2027'],
    ['Carte', Carte, 'Carte des quêtes'],
    ['Méthode', Methode, 'Méthode'],
    ['Limites', Limites, 'Limites'],
    ['Mes données', Parametres, 'Mes données'],
  ])('%s se rend sans erreur, sans requête réseau', (_nom, Page, titre) => {
    render(<Page />)
    expect(screen.getByRole('heading', { level: 1, name: titre })).toBeTruthy()
    expect(fetchEspion).not.toHaveBeenCalled()
  })

  it('Accueil : bouton Commencer vers la carte, liens méthode et limites', () => {
    render(<Accueil />)
    const commencer = screen.getAllByRole('link', { name: 'Commencer' })
    expect(commencer[0].getAttribute('href')).toBe('#/carte')
    expect(screen.getByRole('link', { name: 'La méthode' }).getAttribute('href')).toBe('#/methode')
    expect(screen.getByRole('link', { name: 'Les limites' }).getAttribute('href')).toBe('#/limites')
    expect(screen.getByText(/Aucune donnée ne quitte ton appareil/)).toBeTruthy()
  })

  it('Carte : un thème par quête, dans l’ordre, avec accès à chaque question', () => {
    render(<Carte />)
    const titres = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent ?? '')
    const attendus = [...content.themes].sort((a, b) => a.ordre - b.ordre).map((t) => t.titre)
    const quetes = titres.filter((t) => attendus.some((a) => t.includes(a)))
    expect(quetes.length).toBe(attendus.length)
    attendus.forEach((a, i) => expect(quetes[i]).toContain(a))
    for (const q of content.questions) {
      expect(screen.getByRole('link', { name: insecables(q.intitule) }).getAttribute('href')).toBe(`#/question/${q.id}`)
    }
  })

  it('Carte : « je ne sais pas » compte comme vu et le badge est attribué', () => {
    const q = content.questions[0]
    act(() => store.repondre({ question_id: q.id, position: null, importance: 1 }))
    render(<Carte />)
    expect(screen.getAllByText(/dont 1 « je ne sais pas »/).length).toBe(1)
    expect(store.get().badges).toContain(BADGE.premiere_reponse)
    expect(screen.getByText('Premier pas')).toBeTruthy()
  })

  it('Carte : signale une fiche mise à jour depuis la réponse, pas une fiche à jour', () => {
    const [a, b] = content.questions
    act(() => {
      store.repondre({ question_id: a.id, position: 1, importance: 1 }, undefined, '2000-01-01')
      store.repondre({ question_id: b.id, position: 1, importance: 1 }, undefined, b.date_maj)
    })
    render(<Carte />)
    expect(screen.getAllByText('Mise à jour depuis ta réponse').length).toBe(1)
  })

  it('Méthode : l’exemple pédagogique est marqué comme tel et calcule 65 % / 67 %', () => {
    render(<Methode />)
    expect(screen.getByText(/Exemple pédagogique, pas une donnée/)).toBeTruthy()
    expect(screen.getByText('65 %')).toBeTruthy()
    expect(screen.getByText('67 %')).toBeTruthy()
  })

  it('Méthode : section « nuance contre désaccord » avec la table 5×5 de l’échelle linéaire', () => {
    render(<Methode />)
    expect(screen.getByRole('heading', { name: 'Nuance contre désaccord' })).toBeTruthy()
    const table = screen.getByRole('table', { name: /Accord selon ta position/ })
    const lignes = [...table.querySelectorAll('tbody tr')].map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent))
    expect(lignes).toEqual([
      ['100 %', '75 %', '50 %', '25 %', '0 %'],
      ['75 %', '100 %', '75 %', '50 %', '25 %'],
      ['50 %', '75 %', '100 %', '75 %', '50 %'],
      ['25 %', '50 %', '75 %', '100 %', '75 %'],
      ['0 %', '25 %', '50 %', '75 %', '100 %'],
    ])
    const texte = document.body.textContent ?? ''
    expect(texte).toMatch(/\+1 \/ -1/)
    expect(texte).toMatch(/\+2 \/ 0/)
    // l'échelle alternative est mentionnée comme à l'étude, pas comme utilisée
    expect(texte).toMatch(/à l’étude/)
    expect(texte).toMatch(/pas utilisée/)
  })
})

describe('Mes données', () => {
  it('« tout effacer » (avec confirmation) vide le localStorage', () => {
    act(() => {
      store.repondre({ question_id: 'x', position: 1, importance: 2 })
      store.sourceConsultee('s')
    })
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull()

    render(<Parametres />)
    fireEvent.click(screen.getByRole('button', { name: 'Tout effacer…' }))
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull() // rien avant confirmation
    fireEvent.click(screen.getByRole('button', { name: 'Oui, tout effacer' }))

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    expect(store.get().reponses).toEqual({})
    expect(screen.getByRole('status').textContent).toMatch(/effacées/)
  })

  it('annuler ne supprime rien', () => {
    act(() => store.repondre({ question_id: 'x', position: 1, importance: 2 }))
    render(<Parametres />)
    fireEvent.click(screen.getByRole('button', { name: 'Tout effacer…' }))
    fireEvent.click(screen.getByRole('button', { name: 'Annuler' }))
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull()
  })

  it('export JSON local via Blob, sans réseau', () => {
    const create = vi.fn(() => 'blob:local')
    const revoke = vi.fn()
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke }))
    const clic = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    render(<Parametres />)
    fireEvent.click(screen.getByRole('button', { name: 'Exporter mes données (JSON)' }))
    expect(create).toHaveBeenCalledOnce()
    expect(clic).toHaveBeenCalledOnce()
    expect(fetchEspion).not.toHaveBeenCalled()
    clic.mockRestore()
  })
})
