/**
 * Chargement du contenu dans l'app (import statique au build : fonctionne hors ligne).
 * Le build échoue avant d'arriver ici si le contenu est invalide (cf. scripts/validate-content.ts).
 *
 * Registre des sources : content/sources.json (facultatif) + content/sources/*.json, fusionnés
 * (ids uniques tous fichiers confondus, contrôlé par parseContent).
 * Les tests remplacent ce module par src/test/contenuFactice.ts (vi.mock), jamais par /content.
 */
import themes from '../../content/themes.json'
import candidats from '../../content/candidats.json'
import termes from '../../content/lexique.json'
import cartes from '../../content/cartes.json'
import { construireContenu, relatifs } from './contexte'

const RACINE = '../../content/'
const sources = import.meta.glob(['../../content/sources.json', '../../content/sources/*.json'], { eager: true, import: 'default' })
const indicateurs = import.meta.glob('../../content/indicateurs/*.json', { eager: true, import: 'default' })
const questions = import.meta.glob('../../content/questions/*.json', { eager: true, import: 'default' })

export const {
  content,
  contentIssues,
  contientFactice,
  sourceParId,
  indicateurParId,
  candidatParId,
  themeParId,
  questionParId,
  questionsDuTheme,
  lexique,
  carteParId,
} = construireContenu({
  themes,
  candidats,
  lexique: termes,
  cartes,
  sources: relatifs(sources, RACINE),
  indicateurs: relatifs(indicateurs, RACINE),
  questions: relatifs(questions, RACINE),
})
