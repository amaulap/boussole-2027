/**
 * Remplaçant de src/content/load.ts pour les tests : même interface, contenu FACTICE des fixtures
 * (src/test/fixtures/content-factice/), jamais le vrai dossier /content.
 *
 * Usage, en tête d'un fichier de test :
 *   vi.mock('../content/load', () => import('../test/contenuFactice'))
 */
import themes from './fixtures/content-factice/themes.json'
import candidats from './fixtures/content-factice/candidats.json'
import sources from './fixtures/content-factice/sources.json'
import { construireContenu, relatifs } from '../content/contexte'
import type { RawContent } from '../content/parse'

const RACINE = './fixtures/content-factice/'
const indicateurs = import.meta.glob('./fixtures/content-factice/indicateurs/*.json', { eager: true, import: 'default' })
const questions = import.meta.glob('./fixtures/content-factice/questions/*.json', { eager: true, import: 'default' })

/** Contenu brut factice (copie modifiable à chaque appel, pour fabriquer des variantes). */
export function brutFactice(): RawContent {
  return structuredClone({
    themes,
    candidats,
    sources: { 'sources.json': sources },
    indicateurs: relatifs(indicateurs, RACINE),
    questions: relatifs(questions, RACINE),
  })
}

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
} = construireContenu(brutFactice())
