// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import type { Voies } from '../content/schemas'
import ComparerVoies from './ComparerVoies'

const v: Voies = {
  titre: 'Titre', intro: 'Intro', limites: 'Limites', source_ids: ['s'],
  criteres: [{ libelle: 'Coût', unite: '€', precision: 'par an' }, { libelle: 'Effet', unite: '%' }],
  options: [
    { id: 'a', titre: 'Chemin A', cadre: 'Cadre', valeurs: [10, -1.5], revers: 'r', interet: 'i', cartes: [] },
    { id: 'b', titre: 'Chemin B', cadre: 'Cadre', valeurs: [20, 2], revers: 'r', interet: 'i', cartes: [] },
  ],
}

it('affiche le signe, sans barre, quand un critère peut être négatif', () => {
  const { container } = render(<ComparerVoies v={v} graine={1} />)
  fireEvent.click(screen.getByRole('button', { name: 'Chemin B' }))
  expect(screen.getByText('+2 %')).toBeTruthy()
  expect(screen.getByText(/de -1,5 à \+2/)).toBeTruthy()
  expect(screen.getByText('(par an)')).toBeTruthy()
  expect(container.querySelectorAll('.pari-barre')).toHaveLength(1)
})

it('met à part, sans barre, les critères qui ne se comparent pas aux autres', () => {
  const { container } = render(<ComparerVoies v={{ ...v, criteres: [v.criteres[0], { libelle: 'Âge', unite: '%', aujourdhui: 3, a_part: true }] }} graine={1} />)
  fireEvent.click(within(container).getByRole('button', { name: 'Chemin B' }))
  expect(within(container).getByText('À part, pour situer')).toBeTruthy()
  expect(container.querySelector('li')?.textContent).toContain('Âge\u00a0: 3')
  expect(container.querySelector('dl')?.textContent).not.toContain('Âge')
})
