import { describe, expect, it } from 'vitest'
import { lettre, melanger, nouvelleGraine } from './aleatoire'

describe('melanger', () => {
  const base = Array.from({ length: 20 }, (_, i) => i)
  it('ne perd ni ne duplique aucun élément et ne modifie pas l’entrée', () => {
    const r = melanger(base, 42)
    expect([...r].sort((a, b) => a - b)).toEqual(base)
    expect(base[0]).toBe(0)
  })
  it('est stable pour une même graine', () => {
    expect(melanger(base, 7)).toEqual(melanger(base, 7))
  })
  it('varie selon la graine', () => {
    expect(melanger(base, 1)).not.toEqual(melanger(base, 2))
  })
  it('gère les tableaux vides', () => {
    expect(melanger([], 3)).toEqual([])
  })
  it('nouvelleGraine renvoie un entier 32 bits', () => {
    const g = nouvelleGraine()
    expect(Number.isInteger(g)).toBe(true)
    expect(g).toBeGreaterThanOrEqual(0)
  })
})

describe('lettre', () => {
  it('A, B… Z, AA', () => {
    expect(lettre(0)).toBe('A')
    expect(lettre(2)).toBe('C')
    expect(lettre(25)).toBe('Z')
    expect(lettre(26)).toBe('AA')
  })
})
