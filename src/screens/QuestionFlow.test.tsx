// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { content } from '../content/load'
import { store } from '../state/store'
import QuestionFlow from './QuestionFlow'

// Contenu FACTICE des fixtures (jamais le vrai dossier /content).
vi.mock('../content/load', () => import('../test/contenuFactice'))

beforeAll(() => {
  // jsdom ne fournit pas ResizeObserver (utilisé par ResponsiveContainer de Recharts)
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver
  }
})
beforeEach(() => store.toutEffacer())
afterEach(() => cleanup())

const nomsCandidats = content.candidats.map((c) => c.nom)
const aucunNom = () => {
  const texte = document.body.textContent ?? ''
  for (const n of nomsCandidats) expect(texte).not.toContain(n)
}

// Question FACTICE avec mini-jeu d'estimation et au moins une position vérifiée.
const q = content.questions.find((x) => x.question_estimation && x.positions.some((p) => p.statut === 'verifie'))!

describe('QuestionFlow', () => {
  it('le contenu factice contient une question exploitable pour ce test', () => {
    expect(q).toBeDefined()
    expect(nomsCandidats.length).toBeGreaterThan(0)
  })

  it('déroule les étapes dans l’ordre, sans jamais afficher de nom de candidat, et enregistre la réponse', () => {
    render(<QuestionFlow id={q.id} />)
    expect(screen.getByRole('heading', { level: 1, name: (n) => n.replace(/\u00a0/g, ' ') === q.intitule })).toBeTruthy()
    // étape 1 seule : la valeur réelle n'est pas encore montrée
    expect(screen.getByRole('heading', { level: 2, name: /Estime avant de voir/ })).toBeTruthy()
    expect(screen.queryByRole('heading', { level: 2, name: /Les chiffres/ })).toBeNull()
    aucunNom()

    // mini-jeu : estimation enregistrée dans le store
    fireEvent.change(screen.getByLabelText(q.question_estimation!.enonce), { target: { value: '12,5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Valider mon estimation' }))
    expect(store.get().estimations[q.id]?.valeur_devinee).toBe(12.5)
    expect(screen.getByText('Écart')).toBeTruthy()

    for (const titre of [/Les chiffres/, /Les arguments/, /Les propositions en présence/, /Ta position/]) {
      fireEvent.click(screen.getByRole('button', { name: 'Continuer' }))
      expect(screen.getByRole('heading', { level: 2, name: titre })).toBeTruthy()
      aucunNom()
    }
    expect(screen.queryByRole('button', { name: 'Continuer' })).toBeNull()

    // arguments : tous présents (ordre aléatoire)
    for (const a of [...q.arguments_pour, ...q.arguments_contre]) expect(screen.getAllByText(a.texte).length).toBeGreaterThan(0)
    // propositions anonymisées
    expect(screen.getByRole('heading', { name: 'Proposition A' })).toBeTruthy()

    // validation : position obligatoire
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer ma réponse' }))
    expect(screen.getByRole('alert').textContent).toMatch(/Choisis une position/)
    expect(store.get().reponses[q.id]).toBeUndefined()

    fireEvent.click(screen.getByLabelText('Plutôt pour'))
    fireEvent.click(screen.getByLabelText(/Très importante/))
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer ma réponse' }))
    expect(store.get().reponses[q.id]).toEqual({ question_id: q.id, position: 1, importance: 3 })
    expect(store.get().journal).toHaveLength(1)

    // mécaniques bonus : avocat du diable = meilleur argument contre
    expect(screen.getByRole('heading', { name: 'Avocat du diable' })).toBeTruthy()
    expect(screen.getAllByText(q.arguments_contre[0].texte).length).toBeGreaterThan(1)
    aucunNom()

    // changement d'avis via l'avocat du diable => journalisé avec son déclencheur
    fireEvent.click(screen.getByRole('button', { name: /me fait revoir ma réponse/ }))
    fireEvent.click(screen.getByLabelText('Je ne sais pas (question exclue du score)'))
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer ma réponse' }))
    expect(store.get().reponses[q.id].position).toBeNull()
    expect(store.get().journal.at(-1)?.declencheur).toBe('avocat_du_diable')
  })

  it('revisite d’une question répondue : toutes les étapes visibles', () => {
    store.repondre({ question_id: q.id, position: -2, importance: 1 })
    render(<QuestionFlow id={q.id} />)
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(5)
    expect(screen.getByText('Fortement contre')).toBeTruthy()
    aucunNom()
  })

  it('estimation passée puis chiffres affichés : le mini-jeu n’est plus jouable', () => {
    render(<QuestionFlow id={q.id} />)
    fireEvent.click(screen.getByRole('button', { name: 'Passer sans estimer' }))
    expect(screen.getByRole('heading', { level: 2, name: /Les chiffres/ })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Valider mon estimation' })).toBeNull()
    expect(screen.getByText(/Estimation passée/)).toBeTruthy()
  })

  it('revisite d’une question répondue sans estimation : pas de formulaire d’estimation', () => {
    store.repondre({ question_id: q.id, position: 1, importance: 1 })
    render(<QuestionFlow id={q.id} />)
    expect(screen.queryByRole('button', { name: 'Valider mon estimation' })).toBeNull()
  })

  it('phase à l’aveugle : une position reprise du parti n’apparaît qu’une fois, sans indice sur son auteur', () => {
    const qv = content.questions.find((x) => x.positions.some((p) => p.via_parti && p.statut === 'verifie'))!
    expect(qv).toBeDefined()
    store.repondre({ question_id: qv.id, position: 0, importance: 1 })
    render(<QuestionFlow id={qv.id} />)
    const textes = [...document.querySelectorAll('.liste-propositions li p')].map((x) => x.textContent ?? '')
    expect(new Set(textes).size).toBe(textes.length)
    for (const t of textes) expect(t).not.toMatch(/parti/i)
    const v = qv.positions.find((p) => p.via_parti && p.statut === 'verifie')!
    expect(textes.filter((t) => t === v.proposition_anonymisee)).toHaveLength(1)
  })

  it('modifier sa réponse : déclencheur facultatif proposé et journalisé ; le focus suit', () => {
    store.repondre({ question_id: q.id, position: 1, importance: 2 })
    render(<QuestionFlow id={q.id} />)
    fireEvent.click(screen.getByRole('button', { name: 'Modifier ma réponse' }))
    expect(document.activeElement?.classList.contains('rappel-intitule')).toBe(true)
    fireEvent.click(screen.getByLabelText('Plutôt contre'))
    fireEvent.change(screen.getByLabelText(/Qu’est-ce qui t’a fait revoir ta réponse/), { target: { value: 'arguments' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer ma réponse' }))
    expect(store.get().journal.at(-1)?.declencheur).toBe('arguments')
    expect(document.activeElement?.textContent).toBe('Ta réponse')
    expect(screen.getByRole('status').textContent).toMatch(/Réponse enregistrée/)
    // texte libre
    fireEvent.click(screen.getByRole('button', { name: 'Modifier ma réponse' }))
    fireEvent.click(screen.getByLabelText('Fortement pour'))
    fireEvent.change(screen.getByLabelText(/Qu’est-ce qui t’a fait revoir ta réponse/), { target: { value: 'autre' } })
    fireEvent.change(screen.getByLabelText(/Précise/), { target: { value: 'Une discussion' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer ma réponse' }))
    expect(store.get().journal.at(-1)?.declencheur).toBe('Une discussion')
  })

  it('après l’estimation, le focus va sur le résultat', () => {
    render(<QuestionFlow id={q.id} />)
    fireEvent.change(screen.getByLabelText(q.question_estimation!.enonce), { target: { value: '10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Valider mon estimation' }))
    expect(document.activeElement?.classList.contains('estimation-resultat')).toBe(true)
  })

  it('question inconnue : message et lien vers la carte', () => {
    render(<QuestionFlow id="question_qui_n_existe_pas" />)
    expect(screen.getByRole('heading', { name: 'Question introuvable' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /carte des quêtes/i }).getAttribute('href')).toBe('#/carte')
  })
})
