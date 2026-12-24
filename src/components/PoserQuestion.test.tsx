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
  it('ne transmet que le sujet et la mesure', () => {
    render(<PoserQuestion sujet="s1" mesure="m1" base="https://exemple.fr/f" />)
    expect(screen.getByRole('link').getAttribute('href')).toBe('https://exemple.fr/f?sujet=s1&mesure=m1')
  })
})
