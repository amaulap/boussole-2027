// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { etatInitial, ficheChangee, reparerEtat, STORAGE_KEY, store, versionFiche } from './store'

afterEach(() => store.toutEffacer())

describe('reparerEtat (données locales corrompues ou modifiées)', () => {
  it('version absente ou différente, ou valeur non objet : état initial', () => {
    expect(reparerEtat(null)).toEqual(etatInitial())
    expect(reparerEtat([1, 2])).toEqual(etatInitial())
    expect(reparerEtat({ version: 2, revele: true })).toEqual(etatInitial())
  })

  it('champ null ou du mauvais type : valeur par défaut (l’app ne plante pas)', () => {
    const e = reparerEtat({ version: 1, journal: null, reponses: 'x', poids: [], badges: {}, sources_consultees: 3, revele: 'oui' })
    expect(e).toEqual(etatInitial())
  })

  it('réponse hors échelle ou importance invalide : écartée ; réponses valides gardées', () => {
    const e = reparerEtat({
      version: 1,
      reponses: {
        q: { question_id: 'q', position: 7, importance: 3 },
        r: { question_id: 'r', position: 1, importance: 9 },
        s: { question_id: 's', position: null, importance: 0 },
        t: { question_id: 'autre', position: 1, importance: 1 },
        u: { question_id: 'u', position: -2, importance: 2 },
      },
    })
    expect(Object.keys(e.reponses).sort()).toEqual(['s', 'u'])
  })

  it('journal : seules les entrées bien formées sont gardées ; poids ramenés dans [0, 1]', () => {
    const ok = { date: '2026-12-17T10:00:00.000Z', question_id: 'q', avant: null, apres: { position: 1, importance: 2 } }
    const e = reparerEtat({ version: 1, journal: [ok, null, { ...ok, apres: { position: 5, importance: 1 } }], poids: { a: 2, b: -1, c: 0.5, d: 'x' } })
    expect(e.journal).toEqual([ok])
    expect(e.poids).toEqual({ a: 1, b: 0, c: 0.5 })
  })
})

describe('synchronisation entre onglets', () => {
  it('effacement dans un autre onglet : l’état en mémoire est relu et ne réécrit pas les anciennes données', () => {
    store.repondre({ question_id: 'q', position: 1, importance: 2 })
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull()
    // Un autre onglet efface tout (simulé : la clé disparaît, puis l'événement storage arrive).
    localStorage.removeItem(STORAGE_KEY)
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: null }))
    expect(store.get().reponses).toEqual({})
    // Une action dans cet onglet ne fait pas revenir les données effacées.
    store.sourceConsultee('s1')
    const stocke = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    expect(stocke.reponses).toEqual({})
    expect(stocke.journal).toEqual([])
  })

  it('modification dans un autre onglet : relue', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...etatInitial(), revele: true }))
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }))
    expect(store.get().revele).toBe(true)
  })
})

it('une révision le même jour signale la fiche aux personnes qui avaient déjà répondu', () => {
  const v2 = { id: 'q', date_maj: '2026-12-24' }
  const v21 = { ...v2, revision: 2 }
  store.repondre({ question_id: 'q', position: 1, importance: 1 } as Parameters<typeof store.repondre>[0], undefined, versionFiche(v2))
  expect(ficheChangee(store.get(), v2)).toBe(false)
  expect(ficheChangee(store.get(), v21)).toBe(true)
  store.confirmer('q', versionFiche(v21))
  expect(ficheChangee(store.get(), v21)).toBe(false)
})
