/**
 * Analyse du contenu brut (partagée entre l'app et le script de validation du build).
 */
import { z } from 'zod'
import {
  CandidatsFile, CartesFile, Indicateur, LexiqueFile, Question, SourcesFile, ThemesFile, validateBundle,
  type ContentBundle, type ValidationIssue,
} from './schemas'

export interface RawContent {
  themes: unknown
  candidats: unknown
  /**
   * Registre des sources, réparti en plusieurs fichiers : nom de fichier -> contenu (tableau de sources).
   * Ex. { 'sources.json': [...], 'sources/registre.json': [...] }. Le registre reste unique logiquement :
   * un id présent dans deux fichiers (ou deux fois dans un même fichier) est une erreur.
   */
  sources: Record<string, unknown>
  /** nom de fichier -> contenu */
  indicateurs: Record<string, unknown>
  questions: Record<string, unknown>
  /** Lexique (content/lexique.json), facultatif. */
  lexique?: unknown
  /** Cartes « Creuser » (content/cartes.json), facultatives. */
  cartes?: unknown
}

export function parseContent(raw: RawContent, opts: { strict?: boolean } = {}): { bundle: ContentBundle; issues: ValidationIssue[] } {
  const issues: ValidationIssue[] = []
  const fmt = (e: z.ZodError) => e.issues.map((i) => `${i.path.join('.') || '(racine)'} : ${i.message}`).join(' ; ')

  function one<T>(schema: z.ZodType<T>, data: unknown, fichier: string): T | null {
    const r = schema.safeParse(data)
    if (!r.success) {
      issues.push({ niveau: 'erreur', fichier, message: fmt(r.error) })
      return null
    }
    return r.data
  }

  const themes = one(ThemesFile, raw.themes, 'themes.json') ?? []
  const candidats = one(CandidatsFile, raw.candidats, 'candidats.json') ?? []
  // Registre des sources : concaténation des fichiers, dans l'ordre des noms de fichiers.
  const fichiersSources = Object.keys(raw.sources).sort()
  const fichiersDe = new Map<string, string[]>()
  const sources = fichiersSources.flatMap((f) => {
    const xs = one(SourcesFile, raw.sources[f], f) ?? []
    for (const s of xs) fichiersDe.set(s.id, [...(fichiersDe.get(s.id) ?? []), f])
    return xs
  })
  const indicateurs = Object.entries(raw.indicateurs)
    .map(([f, d]) => one(Indicateur, d, f))
    .filter((x): x is z.infer<typeof Indicateur> => x !== null)
  const questions = Object.entries(raw.questions)
    .map(([f, d]) => one(Question, d, f))
    .filter((x): x is z.infer<typeof Question> => x !== null)

  const lexique = raw.lexique === undefined ? [] : one(LexiqueFile, raw.lexique, 'lexique.json') ?? []
  const cartes = raw.cartes === undefined ? [] : one(CartesFile, raw.cartes, 'cartes.json') ?? []

  // un fichier = un id : le nom du fichier doit correspondre à l'id
  for (const [f, d] of [...Object.entries(raw.indicateurs), ...Object.entries(raw.questions)]) {
    const base = f.split('/').pop()!.replace(/\.json$/, '')
    const idv = (d as { id?: unknown })?.id
    if (typeof idv === 'string' && idv !== base) issues.push({ niveau: 'erreur', fichier: f, message: `le nom du fichier doit être l'id (« ${idv}.json »)` })
  }

  const bundle: ContentBundle = { themes, candidats, sources, indicateurs, questions, lexique, cartes }
  // Doublon d'id dans le registre : on précise les fichiers concernés.
  for (const i of validateBundle(bundle, opts)) {
    const m = i.fichier === 'sources/*' && /^id en double : (.+)$/.exec(i.message)
    const fs = m ? [...new Set(fichiersDe.get(m[1]) ?? [])] : []
    issues.push(fs.length ? { ...i, message: `${i.message} (${fs.join(', ')})` } : i)
  }
  return { bundle, issues }
}
