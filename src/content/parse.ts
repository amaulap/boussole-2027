/**
 * Analyse du contenu brut (partagée entre l'app et le script de validation du build).
 */
import { z } from 'zod'
import {
  CandidatsFile, Indicateur, Question, SourcesFile, ThemesFile, validateBundle,
  type ContentBundle, type ValidationIssue,
} from './schemas'

export interface RawContent {
  themes: unknown
  candidats: unknown
  sources: unknown
  /** nom de fichier -> contenu */
  indicateurs: Record<string, unknown>
  questions: Record<string, unknown>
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
  const sources = one(SourcesFile, raw.sources, 'sources.json') ?? []
  const indicateurs = Object.entries(raw.indicateurs)
    .map(([f, d]) => one(Indicateur, d, f))
    .filter((x): x is z.infer<typeof Indicateur> => x !== null)
  const questions = Object.entries(raw.questions)
    .map(([f, d]) => one(Question, d, f))
    .filter((x): x is z.infer<typeof Question> => x !== null)

  // un fichier = un id : le nom du fichier doit correspondre à l'id
  for (const [f, d] of [...Object.entries(raw.indicateurs), ...Object.entries(raw.questions)]) {
    const base = f.split('/').pop()!.replace(/\.json$/, '')
    const idv = (d as { id?: unknown })?.id
    if (typeof idv === 'string' && idv !== base) issues.push({ niveau: 'erreur', fichier: f, message: `le nom du fichier doit être l'id (« ${idv}.json »)` })
  }

  const bundle: ContentBundle = { themes, candidats, sources, indicateurs, questions }
  issues.push(...validateBundle(bundle, opts))
  return { bundle, issues }
}
