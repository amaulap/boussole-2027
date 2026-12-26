// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import type { Argument, Indicateur } from '../content/schemas'
import CarteArgument from './CarteArgument'
import GraphIndicateur from './GraphIndicateur'

afterEach(cleanup)

const ind = (serie: { periode: string; valeur: number }[]) =>
  ({ id: 'i', titre: 'Titre', unite: '%', serie, source_ids: [], nature: 'fait', note_methodo: 'n' }) as unknown as Indicateur

it('écrit deux valeurs et leur écart au lieu de tracer une courbe', () => {
  render(<GraphIndicateur indicateur={ind([{ periode: '2024', valeur: 10 }, { periode: '2025', valeur: 12.5 }])} />)
  expect(screen.getByText(/Écart : \+2,5 points/)).toBeTruthy()
  expect(screen.queryByRole('img')).toBeNull()
})

it('trace une courbe à partir de trois valeurs', () => {
  render(<GraphIndicateur indicateur={ind([1, 2, 3].map((v) => ({ periode: `202${v}`, valeur: v })))} />)
  expect(screen.getByRole('img')).toBeTruthy()
})

it('accepte des années inégalement espacées', () => {
  render(<GraphIndicateur indicateur={ind([1921, 1999, 2006, 2025].map((a) => ({ periode: String(a), valeur: a - 1900 })))} />)
  expect(screen.getByRole('img')).toBeTruthy()
  expect(screen.getByText('1921')).toBeTruthy()
})

it('compare des catégories avec des barres, sans courbe', () => {
  render(<GraphIndicateur indicateur={ind([['Gaz', 400], ['Charbon', 900], ['Nucléaire', 6]].map(([periode, valeur]) => ({ periode: String(periode), valeur: Number(valeur) })))} />)
  expect(screen.queryByRole('img')).toBeNull()
  expect(screen.getAllByText('Charbon').length).toBeGreaterThan(0)
  expect(screen.getByText('Catégorie')).toBeTruthy()
})

it('sépare le fait de ce que le camp en conclut', () => {
  render(<CarteArgument argument={{ texte: 'Un fait.', conclusion: 'Un avis.', nature: 'fait', source_ids: [] } as unknown as Argument} camp="pour" />)
  expect(screen.getByText('Ce que ce camp en conclut :').parentElement?.textContent).toContain('Un avis.')
  expect(screen.getByText('Un fait.').textContent).not.toContain('Un avis.')
})
