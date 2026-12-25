// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Commenter from './Commenter'

const ouvrir = vi.fn()
function Page() {
  return (
    <>
      <main>
        <h1>Taxe carbone</h1>
        <section data-ancre="etape:debat">
          <h2>Le débat</h2>
          <button type="button" onClick={ouvrir}>Une <span>accroche</span></button>
          <ul><li>Le texte visé.<div className="creuser"><button type="button">autre chose</button></div></li></ul>
        </section>
        <section data-ancre="etape:reponse" data-prive><h2>Ton avis</h2><p>Plutôt pour</p></section>
      </main>
      <Commenter base="https://exemple.fr/f" />
    </>
  )
}
const champs = () => Object.fromEntries(new URL(screen.getByRole('link').getAttribute('href')!).searchParams)
const choisir = (texte: string) => {
  fireEvent.click(screen.getByRole('button', { name: /Commenter/ }))
  fireEvent.click(screen.getByText(texte))
}

beforeEach(() => { window.location.hash = '#/question/s1'; ouvrir.mockClear(); render(<Page />) })
afterEach(cleanup)

describe('commenter un passage', () => {
  it('transmet la phrase, son emplacement et la version', () => {
    choisir('Le texte visé.')
    expect(champs()).toMatchObject({ page: 'question/s1', ancre: 'etape:debat', endroit: 'Taxe carbone › Le débat', extrait: 'Le texte visé.' })
    expect(champs().version).toMatch(/^\d+\.\d+\.\d+/)
  })
  it('désigne un bouton sans l’actionner', () => {
    choisir('accroche')
    expect(ouvrir).not.toHaveBeenCalled()
    expect(champs().extrait).toBe('Une accroche')
  })
  it('ne transmet jamais l’avis du lecteur', () => {
    choisir('Plutôt pour')
    expect(champs()).not.toHaveProperty('extrait')
    expect(JSON.stringify(champs())).not.toContain('Plutôt pour')
  })
  it('ne relève aucun texte sur l’écran des résultats', () => {
    window.location.hash = '#/resultats'
    fireEvent.click(screen.getByRole('button', { name: /Commenter/ }))
    expect(Object.keys(champs())).toEqual(['page', 'version'])
  })
})
