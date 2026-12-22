import { describe, expect, it } from 'vitest'
import { manifeste } from '../vite.config'

describe('manifeste PWA', () => {
  const json = JSON.stringify(manifeste)

  it('ne contient aucune URL externe ni chemin absolu', () => {
    expect(json).not.toMatch(/https?:\/\//)
    expect(json).not.toMatch(/"(src|start_url|scope|id)":"\//)
  })

  it('est en français, autonome et relatif', () => {
    expect(manifeste.lang).toBe('fr')
    expect(manifeste.display).toBe('standalone')
    expect(manifeste.start_url).toBe('./')
    expect(manifeste.scope).toBe('./')
  })

  it('déclare des icônes 192 et 512', () => {
    const tailles = manifeste.icons.map((i) => i.sizes)
    expect(tailles).toContain('192x192')
    expect(tailles).toContain('512x512')
  })
})
