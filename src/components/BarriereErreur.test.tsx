// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { store } from '../state/store'
import BarriereErreur from './BarriereErreur'

afterEach(() => cleanup())

function Plante(): never {
  throw new Error('écran en panne')
}

describe('BarriereErreur', () => {
  it('un écran qui plante affiche un message et permet d’effacer les données locales', () => {
    const console_ = vi.spyOn(console, 'error').mockImplementation(() => {})
    store.repondre({ question_id: 'q', position: 1, importance: 1 })
    render(<BarriereErreur><Plante /></BarriereErreur>)
    expect(screen.getByRole('heading', { name: 'Un problème est survenu' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Effacer mes données locales' }))
    expect(store.get().reponses).toEqual({})
    console_.mockRestore()
  })
})
