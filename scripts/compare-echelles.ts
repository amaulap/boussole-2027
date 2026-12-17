/**
 * `npm run compare-echelles` : compare, sur le contenu réel de /content, le classement obtenu avec
 * l'échelle d'accord LINÉAIRE (utilisée par l'app, cahier §5) et l'échelle « CAMP » (à l'étude).
 * Sortie : docs/COMPARAISON_ECHELLES.md (écrasé à chaque lancement).
 *
 * Profils de joueurs (tous déterministes : graine fixe, aucun hasard non reproductible) :
 *  - joueurs types, réponses tirées au hasard (graine fixe) :
 *      uniforme : position uniforme de -2 à +2 ;
 *      tranche  : uniquement -2 ou +2 ;
 *      modere   : uniquement -1, 0 ou +1 ;
 *      nuance   : uniquement -1 ou +1 ;
 *    avec, pour chaque question, 10 % de « je ne sais pas » et une importance de 1 à 3 ;
 *  - profils « miroir » : pour chaque candidat ou parti, un joueur qui répond EXACTEMENT comme lui
 *    (sa position retenue par le moteur, importance 2) sur chaque question où il est positionné,
 *    et « je ne sais pas » ailleurs.
 *
 * Comme dans l'app, candidats et partis sont classés séparément, avec les positions vérifiées seulement
 * (statut 'verifie', règle par défaut du moteur) et des poids de thèmes égaux.
 * Indicateurs rapportés, par liste : nombre de profils où le premier change d'une échelle à l'autre,
 * corrélation des rangs (Spearman, sur le classement complet donné par `classer`, départage compris),
 * exemples de profils dont le premier change.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseContent } from '../src/content/parse'
import type { ContentBundle, Question, ValeurPosition } from '../src/content/schemas'
import { classer, computeScores } from '../src/engine/score'
import type { Echelle, Reponse, ResultatCandidat } from '../src/engine/types'
import { positionRetenue, STATUTS_PAR_DEFAUT } from '../src/engine/util'
import { mulberry32 } from '../src/util/aleatoire'
import { lireContenuBrut } from './lire-contenu'

export const GRAINE_DEFAUT = 2027
export const NB_PAR_TYPE_DEFAUT = 50
export const TYPES_JOUEURS = ['uniforme', 'tranche', 'modere', 'nuance'] as const
export type TypeJoueur = (typeof TYPES_JOUEURS)[number]

const VALEURS_PAR_TYPE: Record<TypeJoueur, ValeurPosition[]> = {
  uniforme: [-2, -1, 0, 1, 2],
  tranche: [-2, 2],
  modere: [-1, 0, 1],
  nuance: [-1, 1],
}

export interface Profil {
  id: string
  /** 'type' : joueur tiré au hasard (graine fixe) ; 'miroir' : copie des positions d'une entité. */
  nature: 'type' | 'miroir'
  /** Pour un miroir : id du candidat ou du parti copié. */
  entite?: string
  reponses: Reponse[]
}

/** Joueurs types déterministes (même graine => mêmes profils). */
export function profilsTypes(questions: Question[], graine = GRAINE_DEFAUT, nbParType = NB_PAR_TYPE_DEFAUT): Profil[] {
  const alea = mulberry32(graine)
  const entier = (n: number) => Math.floor(alea() * n)
  const out: Profil[] = []
  for (const type of TYPES_JOUEURS) {
    const valeurs = VALEURS_PAR_TYPE[type]
    for (let k = 1; k <= nbParType; k++) {
      const reponses = questions.map((q): Reponse => {
        const nsp = alea() < 0.1
        const position = valeurs[entier(valeurs.length)]
        const importance = (1 + entier(3)) as 1 | 2 | 3
        return { question_id: q.id, position: nsp ? null : position, importance }
      })
      out.push({ id: `${type}_${String(k).padStart(3, '0')}`, nature: 'type', reponses })
    }
  }
  return out
}

/** Profils miroir : le joueur répond exactement comme l'entité, là où elle est positionnée. */
export function profilsMiroirs(b: ContentBundle): Profil[] {
  return b.candidats.map((c) => ({
    id: `miroir_${c.id}`,
    nature: 'miroir' as const,
    entite: c.id,
    reponses: b.questions.map((q): Reponse => ({
      question_id: q.id,
      position: positionRetenue(q, c.id, STATUTS_PAR_DEFAUT),
      importance: 2,
    })),
  }))
}

export interface ClassementProfil {
  /** Classement complet (ids), dans l'ordre de `classer`. */
  ordre: string[]
  /** Résultats dans l'ordre du classement. */
  resultats: ResultatCandidat[]
  /** Premier avec un score calculé ; null si aucun score. */
  premier: string | null
  /** Vrai si les deux premiers ont le même score (à 1e-9 près). */
  exAequo: boolean
}

/** Classement d'une liste d'entités pour un profil, avec une échelle. */
export function classement(questions: Question[], reponses: Reponse[], ids: string[], echelle: Echelle): ClassementProfil {
  const resultats = classer(computeScores(questions, reponses, {}, ids, { echelle }))
  const [a, b] = resultats
  return {
    ordre: resultats.map((r) => r.candidat_id),
    resultats,
    premier: a && a.score !== null ? a.candidat_id : null,
    exAequo: !!a && !!b && a.score !== null && b.score !== null && Math.abs(a.score - b.score) < 1e-9,
  }
}

/** Corrélation de Spearman entre deux ordres des mêmes éléments ; null si moins de 2 éléments. */
export function spearman(ordreA: string[], ordreB: string[]): number | null {
  const n = ordreA.length
  if (n < 2 || ordreB.length !== n) return null
  const rangB = new Map(ordreB.map((id, i) => [id, i]))
  let d2 = 0
  ordreA.forEach((id, i) => {
    const j = rangB.get(id)
    if (j === undefined) throw new Error(`spearman : « ${id} » absent du second classement`)
    d2 += (i - j) ** 2
  })
  return 1 - (6 * d2) / (n * (n * n - 1))
}

export interface ComparaisonProfil {
  profil: string
  nature: Profil['nature']
  entite?: string
  lineaire: ClassementProfil
  camp: ClassementProfil
  premierChange: boolean
  rho: number | null
}

export interface ComparaisonListe {
  liste: 'candidats' | 'partis'
  ids: string[]
  profils: ComparaisonProfil[]
}

export interface RapportEchelles {
  graine: number
  nbParType: number
  nbQuestions: number
  /** Nombre de questions où au moins une entité a une position retenue (vérifiée). */
  nbQuestionsPositionnees: number
  listes: ComparaisonListe[]
}

/** Comparaison complète (pure) : tous les profils, pour les candidats et pour les partis. */
export function comparerEchelles(
  b: ContentBundle,
  opts: { graine?: number; nbParType?: number } = {},
): RapportEchelles {
  const graine = opts.graine ?? GRAINE_DEFAUT
  const nbParType = opts.nbParType ?? NB_PAR_TYPE_DEFAUT
  const profils = [...profilsTypes(b.questions, graine, nbParType), ...profilsMiroirs(b)]
  const listes: ComparaisonListe[] = (['candidats', 'partis'] as const).map((liste) => {
    const ids = b.candidats.filter((c) => (liste === 'partis' ? c.type === 'parti' : c.type === 'candidat')).map((c) => c.id)
    return {
      liste,
      ids,
      profils: profils.map((p): ComparaisonProfil => {
        const lineaire = classement(b.questions, p.reponses, ids, 'lineaire')
        const camp = classement(b.questions, p.reponses, ids, 'camp')
        return {
          profil: p.id,
          nature: p.nature,
          ...(p.entite ? { entite: p.entite } : {}),
          lineaire,
          camp,
          premierChange: lineaire.premier !== camp.premier,
          rho: spearman(lineaire.ordre, camp.ordre),
        }
      }),
    }
  })
  const nbQuestionsPositionnees = b.questions.filter((q) =>
    b.candidats.some((c) => positionRetenue(q, c.id, STATUTS_PAR_DEFAUT) !== null),
  ).length
  return { graine, nbParType, nbQuestions: b.questions.length, nbQuestionsPositionnees, listes }
}

const pct = (x: number | null) => (x === null ? 'non calculé' : `${(x * 100).toFixed(1).replace('.', ',')} %`)
const nb = (x: number, d = 3) => x.toFixed(d).replace('.', ',')

/** Mise en forme Markdown du rapport (pure). */
export function formaterComparaison(r: RapportEchelles, nbExemples = 5): string {
  const L: string[] = []
  L.push('# Comparaison des échelles d’accord : linéaire (utilisée) / camp (à l’étude)')
  L.push('')
  L.push('> Fichier généré par `npm run compare-echelles` (scripts/compare-echelles.ts) : ne pas modifier à la main.')
  L.push('> Profils de joueurs **simulés** (graine fixe) : ce ne sont pas des données sur de vrais joueurs.')
  L.push('')
  L.push('- Échelle **linéaire** (app, cahier §5) : accord = 1 − |pj − pc| / 4.')
  L.push('- Échelle **camp** (à l’étude) : -2, -1, 0, +1, +2 valent -3, -2, 0, +2, +3 ; accord = 1 − |vj − vc| / 6.')
  L.push(`- Contenu : ${r.nbQuestions} question(s), dont ${r.nbQuestionsPositionnees} avec au moins une position vérifiée.`)
  L.push(
    `- Profils : ${r.nbParType} joueurs par type (${TYPES_JOUEURS.join(', ')}), graine ${r.graine}, ` +
      '10 % de « je ne sais pas », importance 1 à 3 ; plus un profil miroir par candidat ou parti.',
  )
  L.push('- Positions vérifiées seulement, poids de thèmes égaux ; candidats et partis classés séparément (comme dans l’app).')
  if (r.nbQuestionsPositionnees === 0) {
    L.push('')
    L.push('**Comparaison impossible : aucune question n’a de position vérifiée pour l’instant.** Relancer quand le contenu sera rempli.')
    return L.join('\n') + '\n'
  }

  for (const liste of r.listes) {
    L.push('', `## ${liste.liste === 'partis' ? 'Partis' : 'Candidats'} (${liste.ids.length})`)
    if (liste.ids.length === 0) {
      L.push('', 'Aucune entité dans cette liste.')
      continue
    }
    for (const nature of ['type', 'miroir'] as const) {
      const ps = liste.profils.filter((p) => p.nature === nature)
      const avecPremier = ps.filter((p) => p.lineaire.premier !== null || p.camp.premier !== null)
      const changes = avecPremier.filter((p) => p.premierChange)
      const exAequo = avecPremier.filter((p) => p.lineaire.exAequo || p.camp.exAequo)
      const rhos = ps.map((p) => p.rho).filter((x): x is number => x !== null)
      L.push('', `### Profils ${nature === 'type' ? 'joueurs types' : 'miroirs'} (${ps.length})`, '')
      L.push(`- Profils avec un premier calculé : ${avecPremier.length}`)
      L.push(`- Premier différent d’une échelle à l’autre : **${changes.length}** / ${avecPremier.length}`)
      L.push(
        `- Premier différent sans ex æquo en tête (ni en linéaire ni en camp) : ` +
          `**${changes.filter((p) => !p.lineaire.exAequo && !p.camp.exAequo).length}** / ${avecPremier.length}`,
      )
      L.push(`- Profils avec des ex æquo en tête (l’une ou l’autre échelle ; premier désigné par départage technique) : ${exAequo.length}`)
      if (rhos.length) {
        const moy = rhos.reduce((s, x) => s + x, 0) / rhos.length
        L.push(`- Corrélation des rangs (Spearman) : moyenne ${nb(moy)}, minimum ${nb(Math.min(...rhos))} (sur ${rhos.length} profils)`)
      } else L.push('- Corrélation des rangs : non calculable (moins de 2 entités)')
      if (nature === 'type') {
        for (const t of TYPES_JOUEURS) {
          const pt = avecPremier.filter((p) => p.profil.startsWith(`${t}_`))
          L.push(`  - ${t} : premier différent pour ${pt.filter((p) => p.premierChange).length} / ${pt.length}`)
        }
      } else {
        const premierLin = ps.filter((p) => p.lineaire.premier === p.entite).length
        const premierCamp = ps.filter((p) => p.camp.premier === p.entite).length
        const miroirsListe = ps.filter((p) => p.entite && liste.ids.includes(p.entite))
        L.push(
          `- Miroirs des ${liste.liste} de cette liste (${miroirsListe.length}) : l’entité copiée est première ` +
            `${premierLin} fois en linéaire, ${premierCamp} fois en camp (départage technique en cas d’ex æquo).`,
        )
      }
      if (changes.length) {
        L.push('', `Exemples (${Math.min(nbExemples, changes.length)} premier(s) cas) :`, '')
        L.push('| Profil | Premier (linéaire) | Premier (camp) | Spearman |')
        L.push('|---|---|---|---|')
        for (const p of changes.slice(0, nbExemples)) {
          const tete = (c: ClassementProfil) =>
            c.premier === null ? '—' : `${c.premier} (${pct(c.resultats[0].score)}${c.exAequo ? ', ex æquo' : ''})`
          L.push(`| ${p.profil} | ${tete(p.lineaire)} | ${tete(p.camp)} | ${p.rho === null ? '—' : nb(p.rho)} |`)
        }
      }
    }
  }
  return L.join('\n') + '\n'
}

function main() {
  const racine = resolve(import.meta.dirname, '..')
  const { bundle, issues } = parseContent(lireContenuBrut(resolve(racine, 'content')))
  const erreurs = issues.filter((i) => i.niveau === 'erreur')
  let md = formaterComparaison(comparerEchelles(bundle))
  if (erreurs.length)
    md += `\n> ⚠ ${erreurs.length} erreur(s) de validation au moment du calcul : le calcul porte sur le contenu lu, fichiers au format invalide exclus (lancer \`npm run validate-content\`).\n`
  const sortie = resolve(racine, 'docs', 'COMPARAISON_ECHELLES.md')
  mkdirSync(dirname(sortie), { recursive: true })
  writeFileSync(sortie, md)
  console.log(`✓ ${sortie} écrit (${bundle.questions.length} question(s), ${bundle.candidats.length} candidat(s)/parti(s)).`)
}

const lanceDirectement = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (lanceDirectement) main()
