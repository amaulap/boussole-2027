/**
 * État du joueur, stocké UNIQUEMENT en local (localStorage). Aucune donnée ne quitte l'appareil.
 * API minimale, sans dépendance : un store observable + un hook React.
 */
import { useSyncExternalStore } from 'react'
import type { ValeurPosition } from '../content/schemas'
import type { PoidsThemes, Reponse } from '../engine/types'

export const STORAGE_KEY = 'boussole2027:v1'

export interface EntreeJournal {
  /** horodatage ISO, généré sur l'appareil */
  date: string
  question_id: string
  avant: { position: ValeurPosition | null; importance: number } | null
  apres: { position: ValeurPosition | null; importance: number }
  /** ce qui a provoqué le changement, si le joueur l'indique (texte libre ou étape : "avocat_du_diable", "coherence"…) */
  declencheur?: string
}

export interface Estimation {
  question_id: string
  indicateur_id: string
  valeur_devinee: number
  valeur_reelle: number
}

export interface EtatJoueur {
  version: 1
  reponses: Record<string, Reponse>
  poids: PoidsThemes
  estimations: Record<string, Estimation>
  journal: EntreeJournal[]
  /** ids de sources dont le joueur a déplié le détail */
  sources_consultees: string[]
  /** ids de badges obtenus */
  badges: string[]
  /** révélation finale déjà vue */
  revele: boolean
}

export const etatInitial = (): EtatJoueur => ({
  version: 1,
  reponses: {},
  poids: {},
  estimations: {},
  journal: [],
  sources_consultees: [],
  badges: [],
  revele: false,
})

function lire(): EtatJoueur {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (!raw) return etatInitial()
    const parsed = JSON.parse(raw) as Partial<EtatJoueur>
    if (parsed.version !== 1) return etatInitial()
    return { ...etatInitial(), ...parsed }
  } catch {
    return etatInitial()
  }
}

let etat: EtatJoueur = lire()
const abonnes = new Set<() => void>()

function ecrire(next: EtatJoueur) {
  etat = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    /* stockage plein ou indisponible : l'état reste en mémoire */
  }
  abonnes.forEach((f) => f())
}

export const store = {
  get: () => etat,
  subscribe(f: () => void) {
    abonnes.add(f)
    return () => abonnes.delete(f)
  },
  update(fn: (e: EtatJoueur) => EtatJoueur) {
    ecrire(fn(etat))
  },

  /** Enregistre une réponse et journalise le changement d'avis s'il y en a un. */
  repondre(r: Reponse, declencheur?: string) {
    store.update((e) => {
      const avant = e.reponses[r.question_id]
      const change = !avant || avant.position !== r.position || avant.importance !== r.importance
      const journal = change
        ? [
            ...e.journal,
            {
              date: new Date().toISOString(),
              question_id: r.question_id,
              avant: avant ? { position: avant.position, importance: avant.importance } : null,
              apres: { position: r.position, importance: r.importance },
              declencheur,
            },
          ]
        : e.journal
      return { ...e, reponses: { ...e.reponses, [r.question_id]: r }, journal }
    })
  },
  setPoids(theme_id: string, valeur: number) {
    store.update((e) => ({ ...e, poids: { ...e.poids, [theme_id]: Math.min(1, Math.max(0, valeur)) } }))
  },
  poidsAEgalite() {
    store.update((e) => ({ ...e, poids: {} }))
  },
  estimer(est: Estimation) {
    store.update((e) => ({ ...e, estimations: { ...e.estimations, [est.question_id]: est } }))
  },
  sourceConsultee(source_id: string) {
    store.update((e) =>
      e.sources_consultees.includes(source_id) ? e : { ...e, sources_consultees: [...e.sources_consultees, source_id] },
    )
  },
  badge(badge_id: string) {
    store.update((e) => (e.badges.includes(badge_id) ? e : { ...e, badges: [...e.badges, badge_id] }))
  },
  setRevele(v: boolean) {
    store.update((e) => ({ ...e, revele: v }))
  },
  /** Bouton « tout effacer » */
  toutEffacer() {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* rien */
    }
    ecrire(etatInitial())
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* rien */
    }
  },
}

export function useEtat(): EtatJoueur {
  return useSyncExternalStore(store.subscribe, store.get, store.get)
}
