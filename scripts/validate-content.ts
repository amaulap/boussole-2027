/**
 * Validation du contenu. Lancé avant chaque build (prebuild) et dans les tests.
 * Échoue (code 1) s'il y a la moindre erreur. `--strict` refuse aussi le contenu FACTICE.
 * Registre des sources : content/sources.json (facultatif) + content/sources/*.json (cf. lire-contenu.ts).
 */
import { resolve } from 'node:path'
import { parseContent, type RawContent } from '../src/content/parse'
import { lireContenuBrut } from './lire-contenu'

/** BOUSSOLE_CONTENU : valider un autre dossier (un brouillon assemblé à part, avant de l'ajouter au contenu). */
const root = process.env.BOUSSOLE_CONTENU ?? resolve(import.meta.dirname, '..', 'content')
const strict = process.argv.includes('--strict') || process.env.BOUSSOLE_STRICT === '1'

let brut: RawContent
try {
  brut = lireContenuBrut(root)
} catch (e) {
  console.error(`✗ ${(e as Error).message}`)
  process.exit(1)
}

const { bundle, issues } = parseContent(brut, { strict })

const erreurs = issues.filter((i) => i.niveau === 'erreur')
const avert = issues.filter((i) => i.niveau === 'avertissement')
for (const i of avert) console.warn(`⚠ ${i.fichier} : ${i.message}`)
for (const i of erreurs) console.error(`✗ ${i.fichier} : ${i.message}`)
console.log(
  `Contenu : ${bundle.themes.length} thèmes, ${bundle.questions.length} questions, ${bundle.indicateurs.length} indicateurs, ` +
    `${bundle.sources.length} sources (${Object.keys(brut.sources).length} fichier(s)), ${bundle.candidats.length} candidats/partis, ${bundle.lexique?.length ?? 0} termes, ${bundle.cartes?.length ?? 0} cartes — ` +
    `${erreurs.length} erreur(s), ${avert.length} avertissement(s)` +
    (strict ? ' [strict]' : ''),
)
if (erreurs.length) process.exit(1)
