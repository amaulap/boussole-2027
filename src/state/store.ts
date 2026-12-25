/**
 * État du joueur, stocké UNIQUEMENT en local (localStorage). Aucune donnée ne quitte l'appareil.
 * API minimale, sans dépendance : un store observable + un hook React.
 */
import { useSyncExternalStore } from 'react'
import { z } from 'zod'
import { ValeurPosition } from '../content/schemas'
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
  /** question_id -> version (voir `versionFiche`) de la fiche lue au moment de répondre (absent : réponse donnée avant la v2) */
  fiches: Record<string, string>
  poids: PoidsThemes
  estimations: Record<string, Estimation>
  /** Paris du parcours interactif : « question_id:pari_id » -> valeurs devinées */
  paris: Record<string, number[]>
  /** ids des cartes « Creuser » ouvertes */
  cartes_lues: string[]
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
  fiches: {},
  poids: {},
  estimations: {},
  paris: {},
  cartes_lues: [],
  journal: [],
  sources_consultees: [],
  badges: [],
  revele: false,
})

/*
 * Validation de l'état lu dans localStorage : il peut être corrompu, modifié à la main ou venir d'une
 * autre version. On répare CHAMP PAR CHAMP (une entrée invalide est écartée, un champ invalide reprend
 * sa valeur par défaut) plutôt que de faire planter l'app ou de tout jeter.
 */
const Importance = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)])
const ReponseStockee = z.object({ question_id: z.string(), position: ValeurPosition.nullable(), importance: Importance })
const Etape = z.object({ position: ValeurPosition.nullable(), importance: z.number().min(0).max(3) })
const EntreeStockee = z.object({
  date: z.string(),
  question_id: z.string(),
  avant: Etape.nullable(),
  apres: Etape,
  declencheur: z.string().optional(),
})
const EstimationStockee = z.object({
  question_id: z.string(),
  indicateur_id: z.string(),
  valeur_devinee: z.number().refine(Number.isFinite),
  valeur_reelle: z.number().refine(Number.isFinite),
})

const estObjet = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)

function dictionnaire<T>(x: unknown, schema: z.ZodType<T>, cleAttendue: (v: T) => string): Record<string, T> {
  if (!estObjet(x)) return {}
  const out: Record<string, T> = {}
  for (const [k, v] of Object.entries(x)) {
    const r = schema.safeParse(v)
    if (r.success && cleAttendue(r.data) === k) out[k] = r.data
  }
  return out
}

function liste<T>(x: unknown, schema: z.ZodType<T>): T[] {
  if (!Array.isArray(x)) return []
  return x.flatMap((v) => {
    const r = schema.safeParse(v)
    return r.success ? [r.data] : []
  })
}

/** Ramène un état stocké quelconque à un EtatJoueur valide (exporté pour les tests). */
export function reparerEtat(brut: unknown): EtatJoueur {
  if (!estObjet(brut) || brut.version !== 1) return etatInitial()
  const poids: PoidsThemes = {}
  if (estObjet(brut.poids))
    for (const [k, v] of Object.entries(brut.poids))
      if (typeof v === 'number' && Number.isFinite(v)) poids[k] = Math.min(1, Math.max(0, v))
  return {
    version: 1,
    reponses: dictionnaire(brut.reponses, ReponseStockee, (r) => r.question_id),
    fiches: estObjet(brut.fiches)
      ? Object.fromEntries(Object.entries(brut.fiches).filter((e): e is [string, string] => typeof e[1] === 'string'))
      : {},
    poids,
    estimations: dictionnaire(brut.estimations, EstimationStockee, (e) => e.question_id),
    paris: estObjet(brut.paris)
      ? Object.fromEntries(Object.entries(brut.paris).flatMap(([k, v]) => {
          const r = z.array(z.number().refine(Number.isFinite)).min(1).safeParse(v)
          return r.success ? [[k, r.data]] : []
        }))
      : {},
    cartes_lues: liste(brut.cartes_lues, z.string()),
    journal: liste(brut.journal, EntreeStockee),
    sources_consultees: liste(brut.sources_consultees, z.string()),
    badges: liste(brut.badges, z.string()),
    revele: brut.revele === true,
  }
}

function lire(): EtatJoueur {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (!raw) return etatInitial()
    return reparerEtat(JSON.parse(raw))
  } catch {
    return etatInitial()
  }
}

let etat: EtatJoueur = lire()
const abonnes = new Set<() => void>()

/**
 * Plusieurs onglets ouverts : quand un autre onglet modifie ou EFFACE les données, on relit le stockage.
 * Sans cela, l'état resté en mémoire ici réécrirait au prochain changement des données « effacées ».
 */
export function resynchroniser() {
  etat = lire()
  abonnes.forEach((f) => f())
}
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY || e.key === null) resynchroniser()
  })
}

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

  /** Enregistre une réponse et journalise le changement d'avis s'il y en a un. `fiche` : date de la fiche lue. */
  repondre(r: Reponse, declencheur?: string, fiche?: string) {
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
      const fiches = fiche ? { ...e.fiches, [r.question_id]: fiche } : e.fiches
      return { ...e, reponses: { ...e.reponses, [r.question_id]: r }, fiches, journal }
    })
  },
  /** Le joueur garde sa réponse après avoir vu la nouvelle version de la fiche. */
  confirmer(question_id: string, fiche: string) {
    store.update((e) => ({ ...e, fiches: { ...e.fiches, [question_id]: fiche } }))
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
  parier(question_id: string, pari_id: string, valeurs: number[]) {
    store.update((e) => ({ ...e, paris: { ...e.paris, [`${question_id}:${pari_id}`]: valeurs } }))
  },
  carteLue(id: string) {
    if (!etat.cartes_lues.includes(id)) store.update((e) => ({ ...e, cartes_lues: [...e.cartes_lues, id] }))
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

/** Version d'une fiche : sa date, suivie du numéro de révision s'il y en a un (« 2026-12-24/2 »). */
export function versionFiche(q: { date_maj: string; revision?: number }): string {
  return q.revision ? `${q.date_maj}/${q.revision}` : q.date_maj
}

/** Vrai si la fiche a changé depuis la réponse du joueur (la réponse, elle, est toujours gardée). */
export function ficheChangee(e: EtatJoueur, q: { id: string; date_maj: string; revision?: number }): boolean {
  return q.id in e.reponses && e.fiches[q.id] !== versionFiche(q)
}

export function useEtat(): EtatJoueur {
  return useSyncExternalStore(store.subscribe, store.get, store.get)
}
