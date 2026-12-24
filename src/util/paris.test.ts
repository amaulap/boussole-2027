import { describe, expect, it } from 'vitest'
import { pasRond, tracer, type PositionTrace } from './paris'

/** Rejoue un geste, position par position. */
const geste = (n: number, positions: PositionTrace[]) => {
  let etat: { trace: (number | null)[]; ecarts: number[] } = { trace: Array<null>(n).fill(null), ecarts: [] }
  positions.forEach((a, k) => { etat = tracer(etat.trace, etat.ecarts, positions[k - 1] ?? null, a) })
  return etat.trace
}
/** Doigt qui avance par petits pas en suivant f. */
const suivre = (f: (i: number) => number, de: number, a: number, pas: number) =>
  Array.from({ length: Math.round((a - de) / pas) + 1 }, (_, k) => ({ i: de + k * pas, v: f(de + k * pas) }))

describe('tracer', () => {
  const pente = (i: number) => 1 + i
  it('garde la valeur du trait à la verticale de chaque période, sans décalage', () => {
    expect(geste(5, suivre(pente, -0.93, 4, 0.17))).toEqual([1, 2, 3, 4, 5])
  })
  it('donne le même tracé de droite à gauche', () => {
    expect(geste(5, suivre(pente, -0.9, 4, 0.1).reverse())).toEqual([1, 2, 3, 4, 5])
  })
  it('remplit les périodes sautées par un geste rapide', () => {
    expect(geste(5, [{ i: -0.5, v: 0.5 }, { i: 4, v: 5 }])).toEqual([1, 2, 3, 4, 5])
  })
  it('un simple appui règle la période la plus proche', () => {
    expect(geste(3, [{ i: 1.3, v: 7 }])).toEqual([null, 7, null])
  })
})

describe('pasRond', () => {
  it.each([[10, 2], [20, 5], [50, 10], [0.4, 0.1], [1200, 500]])('étendue %d : pas de %d', (etendue, pas) => {
    expect(pasRond(etendue)).toBeCloseTo(pas)
  })
})
