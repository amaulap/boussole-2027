import { describe, expect, it } from 'vitest'
import type { Terme } from '../content/schemas'
import { chercherTermes, insecables } from './lexique'

const terme = (id: string, nom: string, variantes: string[] = [], definition = 'x') =>
  ({ id, terme: nom, variantes, definition, pourquoi: 'x', theme_ids: [], source_ids: [] }) as unknown as Terme

describe('recherche dans le lexique', () => {
  const termes = [
    terme('dette', 'Dette publique', [], 'Ce que doit le PIB'),
    terme('pib', 'PIB', ['produit intérieur brut']),
    terme('interets', 'Intérêts de la dette'),
    terme('etat', "Opérateur de l'État", ['agences']),
  ]
  const ids = (r: string) => chercherTermes(termes, r).map((t) => t.id)
  it('ne cherche pas dans les définitions', () => expect(ids('pib')).toEqual(['pib']))
  it('met en tête les termes qui commencent par la recherche', () => expect(ids('dette')).toEqual(['dette', 'interets']))
  it('ignore les accents et trouve les variantes', () => {
    expect(ids('etat')).toEqual(['etat'])
    expect(ids('agence')).toEqual(['etat'])
    expect(ids('interieur')).toEqual(['pib'])
  })
  it('ne trouve pas un milieu de mot et supporte les caractères spéciaux', () => {
    expect(ids('ette')).toEqual([])
    expect(ids('(')).toEqual([])
  })
})

describe('espaces insécables', () => {
  it('garde les nombres et leurs unités entiers', () => {
    expect(insecables('2 468 € et 100 000 habitants')).toBe('2\u00a0468\u00a0€ et 100\u00a0000 habitants')
    expect(insecables('3 GW, 17 000 km')).toBe('3\u00a0GW, 17\u00a0000\u00a0km')
  })
  it('ne colle pas une année au nombre suivant', () => expect(insecables('en 2025 12 pays')).toBe('en 2025 12 pays'))
})
