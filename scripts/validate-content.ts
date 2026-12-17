/**
 * Validation du contenu. Lancé avant chaque build (prebuild) et dans les tests.
 * Échoue (code 1) s'il y a la moindre erreur. `--strict` refuse aussi le contenu FACTICE.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseContent } from '../src/content/parse'

const root = resolve(import.meta.dirname, '..', 'content')
const strict = process.argv.includes('--strict') || process.env.BOUSSOLE_STRICT === '1'

function readJson(p: string): unknown {
  try {
    return JSON.parse(readFileSync(p, 'utf8'))
  } catch (e) {
    console.error(`✗ ${p} : JSON invalide (${(e as Error).message})`)
    process.exit(1)
  }
}
function readDir(dir: string): Record<string, unknown> {
  const d = join(root, dir)
  if (!existsSync(d)) return {}
  return Object.fromEntries(readdirSync(d).filter((f) => f.endsWith('.json')).map((f) => [`${dir}/${f}`, readJson(join(d, f))]))
}

const { bundle, issues } = parseContent(
  {
    themes: readJson(join(root, 'themes.json')),
    candidats: readJson(join(root, 'candidats.json')),
    sources: readJson(join(root, 'sources.json')),
    indicateurs: readDir('indicateurs'),
    questions: readDir('questions'),
  },
  { strict },
)

const erreurs = issues.filter((i) => i.niveau === 'erreur')
const avert = issues.filter((i) => i.niveau === 'avertissement')
for (const i of avert) console.warn(`⚠ ${i.fichier} : ${i.message}`)
for (const i of erreurs) console.error(`✗ ${i.fichier} : ${i.message}`)
console.log(
  `Contenu : ${bundle.themes.length} thèmes, ${bundle.questions.length} questions, ${bundle.indicateurs.length} indicateurs, ` +
    `${bundle.sources.length} sources, ${bundle.candidats.length} candidats/partis — ${erreurs.length} erreur(s), ${avert.length} avertissement(s)` +
    (strict ? ' [strict]' : ''),
)
if (erreurs.length) process.exit(1)
