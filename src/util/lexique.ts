/** Repérage des termes du lexique dans un texte, et recherche sans accents ni casse. */
import type { Question, Terme } from '../content/schemas'

export type Morceau = string | { texte: string; terme: Terme }

const echapper = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** Un sigle (« PIB », « OFCE ») se cherche en respectant la casse ; un mot courant, non. */
const estSigle = (x: string) => /^[A-Z0-9]{2,}$/.test(x)

/**
 * Découpe un texte : les termes connus deviennent des objets, le reste des chaînes. Seule la PREMIÈRE
 * apparition de chaque terme est repérée (sinon tout est souligné). L'expression la plus longue gagne
 * (« déficit public » avant « déficit »).
 */
export function decouper(texte: string, termes: Terme[]): Morceau[] {
  const parEcriture = new Map<string, Terme>()
  for (const t of termes) for (const e of [t.terme, ...t.variantes]) parEcriture.set(estSigle(e) ? e : e.toLowerCase(), t)
  if (parEcriture.size === 0) return [texte]
  const motifs = [...parEcriture.keys()].sort((a, b) => b.length - a.length).map(echapper)
  const re = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${motifs.join('|')})(?![\\p{L}\\p{N}_])`, 'giu')
  const vus = new Set<string>()
  const out: Morceau[] = []
  let fin = 0
  for (const m of texte.matchAll(re)) {
    const terme = parEcriture.get(m[0]) ?? parEcriture.get(m[0].toLowerCase())
    if (!terme || vus.has(terme.id)) continue
    vus.add(terme.id)
    if (m.index > fin) out.push(texte.slice(fin, m.index))
    out.push({ texte: m[0], terme })
    fin = m.index + m[0].length
  }
  if (fin < texte.length) out.push(texte.slice(fin))
  return out
}

export const normaliser = (x: string) => x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

/** Termes dont le nom, une variante ou la définition contient la recherche ; les noms d'abord. */
export function chercherTermes(termes: Terme[], recherche: string): Terme[] {
  const r = normaliser(recherche)
  const tries = [...termes].sort((a, b) => a.terme.localeCompare(b.terme, 'fr'))
  if (!r) return tries
  const parNom = tries.filter((t) => [t.terme, ...t.variantes].some((x) => normaliser(x).includes(r)))
  return [...parNom, ...tries.filter((t) => !parNom.includes(t) && normaliser(t.definition).includes(r))]
}

/** Questions dont les textes emploient le terme. */
export function questionsDuTerme(t: Terme, questions: Question[]): Question[] {
  return questions.filter((q) =>
    [
      q.intitule, q.parcours?.enjeu ?? q.contexte, q.consensus_note,
      ...(q.parcours?.reperes.map((r) => r.texte) ?? []),
      ...[...q.arguments_pour, ...q.arguments_contre].map((a) => a.texte),
    ].some((x) => decouper(x, [t]).some((m) => typeof m !== 'string')),
  )
}

/** Espaces insécables avant la ponctuation double et le signe %, pour ne pas les laisser seuls en début de ligne. */
export const insecables = (t: string) => t.replace(/ ([?!:;%»€])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
