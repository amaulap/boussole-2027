/**
 * Construction du contenu chargé (bundle validé + index) à partir du contenu brut.
 * Pure : utilisée par ./load.ts (vrai dossier /content) et par les tests
 * (src/test/contenuFactice.ts, contenu factice des fixtures, ou contenu vide / partiel).
 */
import { parseContent, type RawContent } from './parse'

export function construireContenu(raw: RawContent) {
  const { bundle, issues } = parseContent(raw)
  return {
    content: bundle,
    contentIssues: issues,
    /** Vrai si une partie du contenu chargé est marquée FACTICE (affiche un bandeau). */
    contientFactice: [
      ...bundle.themes, ...bundle.candidats, ...bundle.sources, ...bundle.indicateurs, ...bundle.questions,
      ...bundle.questions.flatMap((q) => q.positions.map((p) => ({ factice: p.factice }))),
    ].some((x) => x.factice),
    sourceParId: new Map(bundle.sources.map((s) => [s.id, s])),
    indicateurParId: new Map(bundle.indicateurs.map((i) => [i.id, i])),
    candidatParId: new Map(bundle.candidats.map((c) => [c.id, c])),
    lexique: bundle.lexique ?? [],
    carteParId: new Map((bundle.cartes ?? []).map((c) => [c.id, c])),
    themeParId: new Map(bundle.themes.map((t) => [t.id, t])),
    questionParId: new Map(bundle.questions.map((q) => [q.id, q])),
    questionsDuTheme: (theme_id: string) => bundle.questions.filter((q) => q.theme_id === theme_id),
  }
}

export type ContenuCharge = ReturnType<typeof construireContenu>

/**
 * Clés de `import.meta.glob` ramenées au chemin relatif au dossier de contenu :
 * « ../../content/sources/registre.json » → « sources/registre.json » (racine = « ../../content/ »).
 */
export function relatifs(fichiers: Record<string, unknown>, racine: string): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(fichiers).map(([k, v]) => [k.startsWith(racine) ? k.slice(racine.length) : k, v]),
  )
}
