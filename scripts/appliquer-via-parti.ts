/// <reference types="node" />
/**
 * `npm run appliquer-via-parti` : reprise automatique de la position du parti par son candidat (`via_parti`).
 *
 * Décision de l'utilisateur du 2026-12-22 (GUIDE_CODAGE §4) : un candidat silencieux sur une question reçoit la
 * promesse vérifiée de SON parti (son `parti_id` dans `content/candidats.json`), jamais celle d'un parti qui le
 * soutient sans être le sien.
 *
 * Pour chaque question et chaque candidat ayant un `parti_id` (promesses seulement, les votes ne sont pas copiés) :
 *  - le candidat n'a pas de promesse, ou une promesse `non_positionne`, et le parti a une promesse `verifie`
 *    → la promesse du candidat devient une COPIE de celle du parti (`via_parti: true` ; même valeur, statut,
 *      origine, date, source_ids et proposition_anonymisee ; pas de citation_courte) ;
 *  - le candidat a déjà une copie `via_parti` → elle est remise à jour si la promesse du parti a changé, et
 *    RETIRÉE (repasse `non_positionne`) si le parti n'a plus de promesse `verifie` ;
 *  - le candidat a sa propre promesse `a_verifier` → elle est CONSERVÉE (piste propre au candidat) et signalée ;
 *  - le candidat a sa propre promesse `verifie` → rien.
 * Toute promesse `via_parti` d'un candidat SANS `parti_id` est retirée (repasse `non_positionne`).
 * Un vote marqué `via_parti` est seulement signalé (aucune règle automatique).
 *
 * Le script est idempotent : le relancer sans changement de contenu ne modifie aucun fichier.
 * Options : --date=AAAA-MM-JJ (date_maj des questions modifiées, défaut : aujourd'hui), --dry-run (n'écrit rien).
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Position telle qu'écrite dans les fichiers JSON (champs facultatifs absents, pas de valeurs par défaut). */
export interface PositionBrute {
  candidat_id: string
  valeur: number | null
  origine?: 'programme' | 'declaration' | 'vote'
  via_parti?: boolean
  proposition_anonymisee?: string
  citation_courte?: string
  source_ids: string[]
  date?: string
  statut: 'verifie' | 'a_verifier' | 'non_positionne'
  [cle: string]: unknown
}

export interface QuestionBrute {
  id: string
  positions: PositionBrute[]
  date_maj: string
  [cle: string]: unknown
}

export interface CandidatBrut {
  id: string
  type: 'candidat' | 'parti'
  parti_id?: string | null
  [cle: string]: unknown
}

export type TypeEvenement = 'cree' | 'mis_a_jour' | 'retire' | 'a_verifier_conserve' | 'vote_via_parti'

export interface Evenement {
  type: TypeEvenement
  question_id: string
  candidat_id: string
  parti_id: string | null
  detail: string
}

export interface ResultatViaParti {
  questions: QuestionBrute[]
  evenements: Evenement[]
  /** ids des questions dont les positions ont changé */
  modifiees: string[]
}

const estVote = (p: Pick<PositionBrute, 'origine'>) => p.origine === 'vote'

/** Copie conforme de la promesse du parti, pour le candidat (ordre des clés stable). */
export function copieDuParti(candidatId: string, pp: PositionBrute): PositionBrute {
  return {
    candidat_id: candidatId,
    valeur: pp.valeur,
    ...(pp.origine ? { origine: pp.origine } : {}),
    via_parti: true,
    ...(pp.proposition_anonymisee !== undefined ? { proposition_anonymisee: pp.proposition_anonymisee } : {}),
    source_ids: [...pp.source_ids],
    ...(pp.date ? { date: pp.date } : {}),
    statut: pp.statut,
  }
}

/** Promesse vide (copie retirée). */
export function nonPositionne(candidatId: string): PositionBrute {
  return { candidat_id: candidatId, valeur: null, source_ids: [], statut: 'non_positionne' }
}

const egal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Applique la règle via_parti à toutes les questions (fonction pure : ne modifie pas ses arguments). */
export function appliquerViaParti(questions: QuestionBrute[], candidats: CandidatBrut[]): ResultatViaParti {
  const evenements: Evenement[] = []
  const modifiees: string[] = []
  const partiDe = new Map(candidats.filter((c) => c.type === 'candidat').map((c) => [c.id, c.parti_id ?? null]))
  const ordre = new Map(candidats.map((c, i) => [c.id, i]))

  const sortie = questions.map((q0) => {
    const q: QuestionBrute = structuredClone(q0)
    const ev = (type: TypeEvenement, candidat_id: string, parti_id: string | null, detail: string) =>
      evenements.push({ type, question_id: q.id, candidat_id, parti_id, detail })
    let change = false

    // Votes marqués via_parti : signalés seulement.
    for (const p of q.positions)
      if (p.via_parti && estVote(p)) ev('vote_via_parti', p.candidat_id, partiDe.get(p.candidat_id) ?? null, 'vote marqué via_parti (non traité)')

    for (const [candidatId, partiId] of partiDe) {
      const i = q.positions.findIndex((p) => p.candidat_id === candidatId && !estVote(p))
      const cp = i >= 0 ? q.positions[i] : undefined
      const pp = partiId ? q.positions.find((p) => p.candidat_id === partiId && !estVote(p)) : undefined
      const partiVerifie = pp?.statut === 'verifie' ? pp : undefined

      let cible: PositionBrute | undefined
      if (cp?.via_parti) {
        if (partiVerifie) {
          cible = copieDuParti(candidatId, partiVerifie)
          if (!egal(cible, cp)) ev('mis_a_jour', candidatId, partiId, `copie remise à jour sur la promesse de ${partiId}`)
        } else {
          cible = nonPositionne(candidatId)
          ev('retire', candidatId, partiId,
            partiId ? `le parti ${partiId} n'a plus de promesse vérifiée` : 'candidat sans parti_id : via_parti impossible')
        }
      } else if (partiVerifie && (!cp || cp.statut === 'non_positionne')) {
        cible = copieDuParti(candidatId, partiVerifie)
        ev('cree', candidatId, partiId, `promesse de ${partiId} reprise (valeur ${partiVerifie.valeur})`)
      } else if (partiVerifie && cp?.statut === 'a_verifier') {
        ev('a_verifier_conserve', candidatId, partiId,
          `piste propre du candidat conservée ; le parti ${partiId} a une promesse vérifiée (valeur ${partiVerifie.valeur})`)
      }

      if (cible && (!cp || !egal(cible, cp))) {
        if (i >= 0) q.positions[i] = cible
        else q.positions.push(cible)
        change = true
      }
    }

    if (change) {
      // Ordre stable : registre, promesse avant vote.
      q.positions.sort((a, b) =>
        (ordre.get(a.candidat_id) ?? 1e9) - (ordre.get(b.candidat_id) ?? 1e9) || Number(estVote(a)) - Number(estVote(b)))
      modifiees.push(q.id)
    }
    return q
  })
  return { questions: sortie, evenements, modifiees }
}

/** Rapport lisible. */
export function formaterRapport(r: ResultatViaParti): string {
  const L: string[] = []
  const types: [TypeEvenement, string][] = [
    ['cree', 'Copies créées'], ['mis_a_jour', 'Copies mises à jour'], ['retire', 'Copies retirées'],
    ['a_verifier_conserve', 'Pistes « à vérifier » du candidat conservées (le parti a une promesse vérifiée)'],
    ['vote_via_parti', 'Votes marqués via_parti (à examiner à la main)'],
  ]
  for (const [t, titre] of types) {
    const ev = r.evenements.filter((e) => e.type === t)
    L.push(`${titre} : ${ev.length}`)
    for (const e of ev) L.push(`  - ${e.question_id} · ${e.candidat_id} : ${e.detail}`)
  }
  L.push(`Questions modifiées : ${r.modifiees.length}${r.modifiees.length ? ` (${r.modifiees.join(', ')})` : ''}`)
  return L.join('\n')
}

function main() {
  const args = process.argv.slice(2)
  const optDate = args.find((a) => a.startsWith('--date='))?.slice('--date='.length)
  const date = optDate ?? new Date().toISOString().slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    console.error(`--date invalide : ${date}`)
    process.exit(2)
  }
  const dryRun = args.includes('--dry-run')
  const racine = resolve(import.meta.dirname, '..', 'content')
  const candidats = JSON.parse(readFileSync(join(racine, 'candidats.json'), 'utf8')) as CandidatBrut[]
  const dossier = join(racine, 'questions')
  const fichiers = readdirSync(dossier).filter((f) => f.endsWith('.json')).sort()
  const questions = fichiers.map((f) => JSON.parse(readFileSync(join(dossier, f), 'utf8')) as QuestionBrute)
  const r = appliquerViaParti(questions, candidats)
  console.log(formaterRapport(r))
  if (dryRun) return
  r.questions.forEach((q, k) => {
    if (!r.modifiees.includes(q.id)) return
    q.date_maj = date
    writeFileSync(join(dossier, fichiers[k]), JSON.stringify(q, null, 2) + '\n')
  })
  console.log(r.modifiees.length ? `✓ ${r.modifiees.length} fichier(s) écrit(s).` : '✓ Aucun changement (contenu déjà à jour).')
}

const lanceDirectement = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (lanceDirectement) main()
