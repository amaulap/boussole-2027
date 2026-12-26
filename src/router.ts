/** Routage minimal par hash (compatible GitHub Pages et hors ligne). */
import { useSyncExternalStore } from 'react'

export type Route =
  | { nom: 'accueil' }
  | { nom: 'carte'; id?: string }
  | { nom: 'question'; id: string }
  | { nom: 'resultats' }
  | { nom: 'methode' }
  | { nom: 'limites' }
  | { nom: 'journal' }
  | { nom: 'parametres' }
  | { nom: 'lexique'; id?: string }

/** Décode un segment d'URL ; un segment mal encodé (ex. « %E0 ») est gardé tel quel au lieu de faire planter l'app. */
function decoder(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decoder)
  switch (parts[0]) {
    case 'carte': return parts[1] ? { nom: 'carte', id: parts[1] } : { nom: 'carte' }
    case 'question': return parts[1] ? { nom: 'question', id: parts[1] } : { nom: 'carte' }
    case 'resultats': return { nom: 'resultats' }
    case 'methode': return { nom: 'methode' }
    case 'limites': return { nom: 'limites' }
    case 'journal': return { nom: 'journal' }
    case 'parametres': return { nom: 'parametres' }
    case 'lexique': return parts[1] ? { nom: 'lexique', id: parts[1] } : { nom: 'lexique' }
    default: return { nom: 'accueil' }
  }
}

export function href(r: Route): string {
  if ((r.nom === 'lexique' || r.nom === 'carte') && r.id) return `#/${r.nom}/${encodeURIComponent(r.id)}`
  return r.nom === 'question' ? `#/question/${encodeURIComponent(r.id)}` : r.nom === 'accueil' ? '#/' : `#/${r.nom}`
}

export function naviguer(r: Route) {
  window.location.hash = href(r)
  window.scrollTo(0, 0)
}

const sub = (f: () => void) => {
  window.addEventListener('hashchange', f)
  return () => window.removeEventListener('hashchange', f)
}
export function useRoute(): Route {
  const hash = useSyncExternalStore(sub, () => window.location.hash, () => '')
  return parseHash(hash)
}
