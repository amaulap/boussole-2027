/// <reference types="node" />
/**
 * Lecture du dossier /content depuis le disque, partagée par les scripts (validate-content,
 * check-sources, compare-echelles) et par le test du vrai contenu (src/content/content.test.ts).
 * L'app, elle, charge le même contenu par import statique (src/content/load.ts).
 *
 * Registre des sources : un registre LOGIQUE unique, réparti dans `content/sources.json` (s'il existe)
 * et dans `content/sources/*.json`. Les ids doivent être uniques tous fichiers confondus
 * (contrôlé par parseContent).
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { RawContent } from '../src/content/parse'

/** Lit un fichier JSON ; lève une erreur lisible si le JSON est invalide. */
export function lireJson(p: string): unknown {
  try {
    return JSON.parse(readFileSync(p, 'utf8'))
  } catch (e) {
    throw new Error(`${p} : JSON invalide (${(e as Error).message})`)
  }
}

/** Fichiers `<dir>/*.json` (triés), indexés par chemin relatif à `root` (« dir/fichier.json »). */
export function lireDossier(root: string, dir: string): Record<string, unknown> {
  const abs = join(root, dir)
  if (!existsSync(abs)) return {}
  return Object.fromEntries(
    readdirSync(abs)
      .filter((f) => f.endsWith('.json'))
      .sort()
      .map((f) => [`${dir}/${f}`, lireJson(join(abs, f))]),
  )
}

/** Fichiers du registre des sources : `sources.json` (facultatif) puis `sources/*.json`. */
export function lireSources(root: string): Record<string, unknown> {
  const unique = join(root, 'sources.json')
  return {
    ...(existsSync(unique) ? { 'sources.json': lireJson(unique) } : {}),
    ...lireDossier(root, 'sources'),
  }
}

/** Contenu brut complet du dossier `root` (à passer à parseContent). */
export function lireContenuBrut(root: string): RawContent {
  return {
    themes: lireJson(join(root, 'themes.json')),
    candidats: lireJson(join(root, 'candidats.json')),
    sources: lireSources(root),
    indicateurs: lireDossier(root, 'indicateurs'),
    questions: lireDossier(root, 'questions'),
    ...(existsSync(join(root, 'lexique.json')) ? { lexique: lireJson(join(root, 'lexique.json')) } : {}),
    ...(existsSync(join(root, 'cartes.json')) ? { cartes: lireJson(join(root, 'cartes.json')) } : {}),
  }
}
