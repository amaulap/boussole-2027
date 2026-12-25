// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import PoserQuestion from './PoserQuestion'

afterEach(cleanup)

describe('lien « Ma question n’est pas là »', () => {
  it('reste caché sans adresse de formulaire', () => {
    render(<PoserQuestion sujet="s1" base="" />)
    expect(screen.queryByRole('link')).toBeNull()
  })
  it('ne transmet que l’écran, la mesure et la version', () => {
    render(<PoserQuestion sujet="s1" mesure="m1" base="https://exemple.fr/f" />)
    const u = new URL(screen.getByRole('link').getAttribute('href')!)
    expect([...u.searchParams.keys()]).toEqual(['page', 'ancre', 'endroit', 'version'])
    expect(u.searchParams.get('page')).toBe('question/s1')
    expect(u.searchParams.get('ancre')).toBe('mesure:m1')
  })
})
