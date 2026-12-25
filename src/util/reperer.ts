/** Situe un passage de la page à l'écran : ce qu'il dit, et où il se trouve. */
import type { Repere } from './formulaire'

const BLOCS = 'p, li, dt, dd, th, td, h1, h2, h3, h4, figure, svg, summary, label, legend, button, blockquote'
/** Éléments voisins qui ne font pas partie du texte visé. */
const A_COTE = '.creuser, .sources, .sr-only, .porte-etat, .commenter, .etape-numero, .etape-icone, svg, input, select, details, ul, ol'
/** Ce qui raconte le lecteur (son pari, son avis) : jamais transmis. */
const PRIVE = '[data-prive], .pari-verdict'
/** Écrans qui montrent les réponses du lecteur : on n'y relève aucun texte. */
const PAGES_PRIVEES = ['resultats', 'journal', 'parametres']

export const propre = (t: string) => t.replace(/\s+/g, ' ').trim()
export const pageActuelle = () => window.location.hash.replace(/^#\/?/, '') || 'accueil'
export const pagePrivee = (page: string) => PAGES_PRIVEES.includes(page.split('/')[0])

function texteDe(el: Element): string {
  if (el.matches('svg, figure')) return ''
  const copie = el.cloneNode(true) as Element
  copie.querySelectorAll(A_COTE).forEach((x) => x.remove())
  // Le libellé (« Pour la mesure ») est au-dessus du texte à l'écran : sans séparateur, les mots se colleraient.
  copie.querySelectorAll('.camp').forEach((x) => x.append(' : '))
  return propre(copie.textContent ?? '')
}

/** Titres qui coiffent l'élément, du plus grand au plus petit. */
function titres(el: Element, zone: Element): string[] {
  const pile: Array<{ niveau: number; texte: string }> = []
  for (const h of zone.querySelectorAll('h1, h2, h3, h4')) {
    if (h !== el && !(h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) break
    const niveau = Number(h.tagName[1])
    while (pile.length > 0 && pile[pile.length - 1].niveau >= niveau) pile.pop()
    pile.push({ niveau, texte: texteDe(h) })
  }
  return pile.map((x) => x.texte).filter(Boolean)
}

function ancres(el: Element): string {
  const res: string[] = []
  for (let x: Element | null = el.closest('[data-ancre]'); x; x = x.parentElement?.closest('[data-ancre]') ?? null) {
    res.unshift(x.getAttribute('data-ancre')!)
  }
  return res.join(' > ')
}

/** `phrase` : les mots surlignés par le lecteur, s'il y en a. */
export function reperer(cible: Element, zone: Element, phrase = ''): Repere {
  const page = pageActuelle()
  if (pagePrivee(page)) return { page }
  const el = cible.closest('figure, svg') ?? cible.closest(BLOCS) ?? cible
  const lieu: Repere = { page, ancre: ancres(el) || undefined, endroit: titres(el, zone).join(' › ') || undefined }
  if (el.closest(PRIVE)) return lieu
  const bloc = texteDe(el)
  const choisi = propre(phrase)
  if (choisi) return { ...lieu, extrait: choisi, contexte: bloc && bloc !== choisi ? bloc : undefined }
  if (el.matches('figure, svg')) return { ...lieu, extrait: '[le graphique]' }
  return { ...lieu, extrait: bloc || undefined }
}
