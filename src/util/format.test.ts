import { describe, expect, it } from 'vitest'
import { formatPeriode } from './format'

describe('formatPeriode', () => {
  it('écrit les semestres et les dates en clair, et laisse le reste tel quel', () => {
    expect(formatPeriode('2026-S1')).toBe('1er semestre 2026')
    expect(formatPeriode('2023-S2')).toBe('2e semestre 2023')
    expect(formatPeriode('2023-S2', true)).toBe('S2 2023')
    expect(formatPeriode('30/06/2026')).toBe('juin 2026')
    expect(formatPeriode('2025')).toBe('2025')
    expect(formatPeriode('Gazole')).toBe('Gazole')
  })
})
