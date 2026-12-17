/**
 * Chargement du contenu dans l'app (import statique au build : fonctionne hors ligne).
 * Le build échoue avant d'arriver ici si le contenu est invalide (cf. scripts/validate-content.ts).
 */
import themes from '../../content/themes.json'
import candidats from '../../content/candidats.json'
import sources from '../../content/sources.json'
import { parseContent } from './parse'

const indicateurs = import.meta.glob('../../content/indicateurs/*.json', { eager: true, import: 'default' })
const questions = import.meta.glob('../../content/questions/*.json', { eager: true, import: 'default' })

const { bundle, issues } = parseContent({ themes, candidats, sources, indicateurs, questions })

export const content = bundle
export const contentIssues = issues
/** Vrai si une partie du contenu chargé est marquée FACTICE (affiche un bandeau). */
export const contientFactice = [
  ...bundle.themes, ...bundle.candidats, ...bundle.sources, ...bundle.indicateurs, ...bundle.questions,
].some((x) => x.factice)

export const sourceParId = new Map(bundle.sources.map((s) => [s.id, s]))
export const indicateurParId = new Map(bundle.indicateurs.map((i) => [i.id, i]))
export const candidatParId = new Map(bundle.candidats.map((c) => [c.id, c]))
export const themeParId = new Map(bundle.themes.map((t) => [t.id, t]))
export const questionParId = new Map(bundle.questions.map((q) => [q.id, q]))
export const questionsDuTheme = (theme_id: string) => bundle.questions.filter((q) => q.theme_id === theme_id)
