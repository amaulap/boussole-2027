/**
 * `npm run check-sources` (cahier des charges §7) : rapport de fraîcheur des sources et des positions.
 *
 * Liste :
 *  - les positions de plus de 60 jours ;
 *  - les positions `a_verifier` et `non_positionne` ;
 *  - les sources consultées il y a plus de 60 jours ;
 *  - les fiches (questions, candidats/partis) dont `date_maj` a plus de 60 jours ;
 *  - le contenu FACTICE restant.
 *
 * Âge d'une position (choix documenté) : on prend la date la plus RÉCENTE entre
 *  - `position.date` (date de la déclaration, du programme ou du vote) et
 *  - les `date_consultation` des sources qu'elle cite.
 * Raison : ce qui compte est « depuis quand n'a-t-on pas confirmé que cette position tient toujours ».
 * Un vote ancien dont la source vient d'être reconsultée n'est pas à revoir ; une position récente
 * mais dont les sources n'ont pas été reconsultées l'est seulement si sa date est elle-même ancienne.
 * Une position sans date ni source (typiquement `non_positionne`) n'a pas d'âge : elle est listée à part.
 *
 * Options : --date=AAAA-MM-JJ (date de référence, défaut : aujourd'hui), --jours=N (seuil, défaut 60).
 * Code de sortie : toujours 0 (c'est un rapport), sauf contenu illisible (JSON invalide) ou option invalide.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseContent, type RawContent } from '../src/content/parse'
import type { ContentBundle } from '../src/content/schemas'

export const SEUIL_JOURS_DEFAUT = 60

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

/** Vrai si `d` est une date calendaire réelle au format AAAA-MM-JJ. */
export function dateValide(d: string): boolean {
  if (!DATE_RE.test(d)) return false
  const t = Date.parse(`${d}T00:00:00Z`)
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === d
}

/** Nombre de jours entiers entre deux dates AAAA-MM-JJ (ref - d). */
export function joursEntre(d: string, ref: string): number {
  return Math.round((Date.parse(`${ref}T00:00:00Z`) - Date.parse(`${d}T00:00:00Z`)) / 86_400_000)
}

export interface PositionRapport {
  question_id: string
  candidat_id: string
  statut: 'verifie' | 'a_verifier' | 'non_positionne'
  /** Date de référence retenue (cf. en-tête), null si ni date ni source datée. */
  date_reference: string | null
  /** Âge en jours à la date du rapport, null si pas de date de référence. */
  age_jours: number | null
}

export interface ElementDate {
  id: string
  date: string
  age_jours: number
}

export interface RapportSources {
  date_reference: string
  seuil_jours: number
  positionsAnciennes: PositionRapport[]
  /** Positions verifie/a_verifier sans aucune date de référence (ne devrait pas arriver). */
  positionsSansDate: PositionRapport[]
  positionsAVerifier: PositionRapport[]
  positionsNonPositionnees: PositionRapport[]
  sourcesAnciennes: ElementDate[]
  questionsAnciennes: ElementDate[]
  candidatsAnciens: ElementDate[]
  factice: { themes: string[]; candidats: string[]; sources: string[]; indicateurs: string[]; questions: string[]; positions: number }
}

/** Analyse pure du contenu. `dateRef` au format AAAA-MM-JJ. */
export function analyserSources(b: ContentBundle, dateRef: string, seuil = SEUIL_JOURS_DEFAUT): RapportSources {
  const consultation = new Map(b.sources.map((s) => [s.id, s.date_consultation]))
  const age = (d: string) => joursEntre(d, dateRef)
  const ancien = (d: string) => age(d) > seuil
  const parAge = <T extends { age_jours: number | null }>(xs: T[]) => xs.sort((x, y) => (y.age_jours ?? 0) - (x.age_jours ?? 0))

  const toutes: PositionRapport[] = []
  for (const q of b.questions) {
    for (const p of q.positions) {
      const dates = [p.date, ...p.source_ids.map((s) => consultation.get(s))].filter((d): d is string => !!d)
      // AAAA-MM-JJ : l'ordre lexicographique est l'ordre chronologique
      const date_reference = dates.length ? dates.reduce((a, d) => (d > a ? d : a)) : null
      toutes.push({
        question_id: q.id,
        candidat_id: p.candidat_id,
        statut: p.statut,
        date_reference,
        age_jours: date_reference ? age(date_reference) : null,
      })
    }
  }

  const dateEl = (id: string, date: string): ElementDate => ({ id, date, age_jours: age(date) })
  const ids = (xs: { id: string; factice?: true }[]) => xs.filter((x) => x.factice).map((x) => x.id)

  return {
    date_reference: dateRef,
    seuil_jours: seuil,
    positionsAnciennes: parAge(toutes.filter((p) => p.date_reference !== null && ancien(p.date_reference))),
    positionsSansDate: toutes.filter((p) => p.date_reference === null && p.statut !== 'non_positionne'),
    positionsAVerifier: toutes.filter((p) => p.statut === 'a_verifier'),
    positionsNonPositionnees: toutes.filter((p) => p.statut === 'non_positionne'),
    sourcesAnciennes: parAge(b.sources.filter((s) => ancien(s.date_consultation)).map((s) => dateEl(s.id, s.date_consultation))),
    questionsAnciennes: parAge(b.questions.filter((q) => ancien(q.date_maj)).map((q) => dateEl(q.id, q.date_maj))),
    candidatsAnciens: parAge(b.candidats.filter((c) => ancien(c.date_maj)).map((c) => dateEl(c.id, c.date_maj))),
    factice: {
      themes: ids(b.themes),
      candidats: ids(b.candidats),
      sources: ids(b.sources),
      indicateurs: ids(b.indicateurs),
      questions: ids(b.questions),
      positions: b.questions.reduce((n, q) => n + q.positions.filter((p) => p.factice).length, 0),
    },
  }
}

/** Mise en forme texte du rapport (pure). */
export function formaterRapport(r: RapportSources): string {
  const L: string[] = []
  const section = (titre: string, lignes: string[]) => {
    L.push('', `## ${titre} (${lignes.length})`)
    L.push(...(lignes.length ? lignes.map((l) => `  - ${l}`) : ['  (aucun)']))
  }
  const pos = (p: PositionRapport) =>
    `${p.question_id} / ${p.candidat_id}` +
    (p.date_reference ? ` — référence ${p.date_reference} (${p.age_jours} j)` : ' — sans date')
  const el = (e: ElementDate) => `${e.id} — ${e.date} (${e.age_jours} j)`

  L.push(`# Rapport check-sources — date de référence ${r.date_reference}, seuil ${r.seuil_jours} jours`)
  L.push('Âge d’une position = date la plus récente entre sa date et la consultation de ses sources.')
  section(`Positions de plus de ${r.seuil_jours} jours`, r.positionsAnciennes.map(pos))
  section('Positions à vérifier (a_verifier)', r.positionsAVerifier.map(pos))
  section('Positions non positionnées (non_positionne)', r.positionsNonPositionnees.map((p) => `${p.question_id} / ${p.candidat_id}`))
  if (r.positionsSansDate.length) section('Positions sans aucune date (ni date, ni source datée)', r.positionsSansDate.map(pos))
  section(`Sources consultées il y a plus de ${r.seuil_jours} jours`, r.sourcesAnciennes.map(el))
  section(`Questions mises à jour il y a plus de ${r.seuil_jours} jours`, r.questionsAnciennes.map(el))
  section(`Candidats / partis mis à jour il y a plus de ${r.seuil_jours} jours`, r.candidatsAnciens.map(el))

  const f = r.factice
  const nbFactice = f.themes.length + f.candidats.length + f.sources.length + f.indicateurs.length + f.questions.length + f.positions
  L.push('', `## Contenu FACTICE (${nbFactice} élément(s))`)
  if (!nbFactice) L.push('  (aucun)')
  else {
    const ligne = (nom: string, xs: string[]) => {
      if (xs.length) L.push(`  - ${nom} (${xs.length}) : ${xs.join(', ')}`)
    }
    ligne('thèmes', f.themes)
    ligne('candidats / partis', f.candidats)
    ligne('sources', f.sources)
    ligne('indicateurs', f.indicateurs)
    ligne('questions', f.questions)
    if (f.positions) L.push(`  - positions : ${f.positions}`)
  }
  return L.join('\n')
}

/** Date du jour en heure locale, AAAA-MM-JJ. */
export function aujourdhui(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`
}

/** Lit les options de la ligne de commande. Lève une erreur si une option est invalide. */
export function lireOptions(argv: string[], now = new Date()): { date: string; seuil: number } {
  let date = aujourdhui(now)
  let seuil = SEUIL_JOURS_DEFAUT
  for (const a of argv) {
    if (a.startsWith('--date=')) {
      date = a.slice('--date='.length)
      if (!dateValide(date)) throw new Error(`--date invalide : « ${date} » (attendu AAAA-MM-JJ)`)
    } else if (a.startsWith('--jours=')) {
      seuil = Number(a.slice('--jours='.length))
      if (!Number.isInteger(seuil) || seuil < 0) throw new Error(`--jours invalide : « ${a} »`)
    }
  }
  return { date, seuil }
}

/** Lit le dossier /content tel quel (même lecture que scripts/validate-content.ts). */
export function lireContenuBrut(root: string): RawContent {
  const json = (p: string): unknown => {
    try {
      return JSON.parse(readFileSync(p, 'utf8'))
    } catch (e) {
      throw new Error(`${p} : JSON invalide (${(e as Error).message})`)
    }
  }
  const dir = (d: string): Record<string, unknown> => {
    const abs = join(root, d)
    if (!existsSync(abs)) return {}
    return Object.fromEntries(readdirSync(abs).filter((f) => f.endsWith('.json')).map((f) => [`${d}/${f}`, json(join(abs, f))]))
  }
  return {
    themes: json(join(root, 'themes.json')),
    candidats: json(join(root, 'candidats.json')),
    sources: json(join(root, 'sources.json')),
    indicateurs: dir('indicateurs'),
    questions: dir('questions'),
  }
}

function main() {
  try {
    const { date, seuil } = lireOptions(process.argv.slice(2))
    const root = resolve(import.meta.dirname, '..', 'content')
    const { bundle, issues } = parseContent(lireContenuBrut(root))
    const erreurs = issues.filter((i) => i.niveau === 'erreur')
    console.log(formaterRapport(analyserSources(bundle, date, seuil)))
    if (erreurs.length)
      console.log(`\n⚠ ${erreurs.length} erreur(s) de validation : le rapport ne couvre que le contenu valide. Lancer « npm run validate-content ».`)
  } catch (e) {
    console.error(`✗ ${(e as Error).message}`)
    process.exit(1)
  }
}

const lanceDirectement = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (lanceDirectement) main()
