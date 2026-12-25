/**
 * Mise en forme française des nombres, écarts et dates. Ne fabrique aucune donnée :
 * ne fait que présenter des valeurs venues de /content ou saisies par le joueur.
 */

const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })
const nfSigne = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2, signDisplay: 'exceptZero' })
const pct = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0, signDisplay: 'exceptZero' })

export function formatNombre(v: number): string {
  return nf.format(v)
}

/** Pour des barres : si la plus grande atteint 100, toutes s'écrivent sans décimale (« 122 » et « 70 », pas « 70,45 »). */
export function formatBarre(v: number, max: number): string {
  return nf.format(max >= 100 ? Math.round(v) : v)
}

/** « en % du PIB », mais « pour 100 000 habitants » (jamais « en pour »). */
export function enUnite(unite: string): string {
  return unite.startsWith('pour ') ? unite : `en ${unite}`
}

export function formatValeur(v: number, unite: string): string {
  return `${nf.format(v)} ${unite}`.trim()
}

/** Deux pourcentages se soustraient en points : « +14 points », jamais « +14 % ». */
export function formatEcart(v: number, unite: string): string {
  if (unite.startsWith('%')) return `${nfSigne.format(v)} ${Math.abs(v) >= 2 ? 'points' : 'point'}`
  return `${nfSigne.format(v)} ${unite}`.trim()
}

/** Écart relatif en %, ou null si la référence vaut 0. */
export function ecartRelatif(devine: number, reel: number): number | null {
  if (reel === 0) return null
  return ((devine - reel) / Math.abs(reel)) * 100
}

export function formatPourcentSigne(p: number): string {
  return `${pct.format(p)} %`
}

/** Période d'une série, en clair : « 2026-S1 » -> « 1er semestre 2026 » (ou « S1 2026 » sur un axe), « 30/06/2026 » -> « juin 2026 ». */
export function formatPeriode(p: string, court = false): string {
  const s = /^(\d{4})-S([12])$/.exec(p)
  if (s) return court ? `S${s[2]} ${s[1]}` : `${s[2] === '1' ? '1er' : '2e'} semestre ${s[1]}`
  const j = /^\d{2}\/(\d{2})\/(\d{4})$/.exec(p)
  if (j) return new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(Number(j[2]), Number(j[1]) - 1, 1)))
  return p
}

/** AAAA-MM-JJ -> « 17 décembre 2026 » (sans décalage de fuseau). */
export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!m) return iso
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d)
}

/**
 * Lit un nombre saisi à la française (« 1 234,5 », « 1234.5 », « -3 »).
 * Renvoie null si la saisie n'est pas un nombre fini.
 */
export function lireNombre(saisie: string): number | null {
  const s = saisie.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.')
  if (s === '' || !/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}
