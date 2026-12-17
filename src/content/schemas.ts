/**
 * Schémas zod du contenu. Toute la donnée de l'app vit dans /content et DOIT passer ces schémas
 * plus les contrôles croisés de `validateBundle` (sources existantes, références valides…).
 * Règle « zéro invention » : un chiffre ou une position sans source ne passe pas.
 */
import { z } from 'zod'

const id = z.string().regex(/^[a-z0-9_]+$/, 'id en snake_case minuscule')
const dateISO = z.iso.date() // AAAA-MM-JJ

/** Marqueur de contenu factice (phase 2 uniquement). Le build en mode strict refuse tout contenu factice. */
const factice = z.literal(true).optional()

export const NatureArgument = z.enum(['fait', 'projection', 'valeur'])
export const NatureIndicateur = z.enum(['fait', 'projection'])

export const SourceType = z.enum([
  'statistique_officielle', // INSEE, DREES, SDES, ministère…
  'rapport_institutionnel', // Cour des comptes, COR, HCC, CGLPL…
  'texte_juridique', // loi, décision du Conseil constitutionnel…
  'vote_parlementaire', // scrutin AN, Sénat, Parlement européen
  'programme', // programme officiel d'un candidat ou d'un parti
  'declaration', // déclaration publique datée (discours, interview, communiqué)
  'organisation_internationale', // Eurostat, OCDE, Commission…
  'etude', // étude académique ou think tank (à étiqueter comme telle)
  'presse', // article de presse (pour dater une déclaration, jamais seul pour un chiffre)
])

export const Source = z.object({
  id,
  organisme: z.string().min(1),
  titre: z.string().min(1),
  url: z.url(),
  date_consultation: dateISO,
  date_publication: dateISO.optional(),
  type: SourceType,
  note: z.string().optional(),
  factice,
})
export type Source = z.infer<typeof Source>

export const Theme = z.object({
  id,
  titre: z.string().min(1),
  description: z.string().min(1),
  icone: z.string().min(1), // emoji ou nom d'icône neutre
  ordre: z.number().int(),
  factice,
})
export type Theme = z.infer<typeof Theme>

export const StatutDeclaration = z.enum(['declare', 'pressenti', 'non_candidat', 'sans_objet'])

export const Candidat = z.object({
  id,
  /** "candidat" = personne ; "parti" = parti ou mouvement */
  type: z.enum(['candidat', 'parti']),
  nom: z.string().min(1),
  /** Pour un candidat : id du parti qui le soutient (si applicable). */
  parti_id: id.optional(),
  /** Pour un parti : groupe à l'Assemblée nationale (nom officiel). */
  groupe_an: z.string().optional(),
  statut_declaration: StatutDeclaration,
  statut_source_ids: z.array(id).default([]),
  date_maj: dateISO,
  factice,
})
export type Candidat = z.infer<typeof Candidat>

export const PointSerie = z.object({
  periode: z.string().min(1),
  valeur: z.number(),
})

export const ComparaisonUE = z.object({
  pays: z.string().regex(/^[A-Z]{2}$|^UE27$/, 'code pays ISO alpha-2 ou UE27'),
  valeur: z.number(),
  periode: z.string().min(1),
  source_id: id,
})

export const Indicateur = z.object({
  id,
  titre: z.string().min(1),
  unite: z.string().min(1),
  serie: z.array(PointSerie).min(1),
  source_ids: z.array(id).min(1, 'un indicateur doit citer au moins une source'),
  nature: NatureIndicateur,
  /** Hypothèses de la projection (obligatoire si nature = projection). */
  hypotheses: z.string().optional(),
  note_methodo: z.string().min(1),
  comparaisons_ue: z.array(ComparaisonUE).optional(),
  /**
   * Rôle particulier de l'indicateur dans l'app (au plus un indicateur par rôle, vérifié par validateBundle).
   * `reference_budget_etat` : ordre de grandeur du budget de l'État utilisé par l'enveloppe budgétaire.
   * L'app retrouve l'indicateur par ce rôle, jamais par un id écrit dans le code.
   */
  role: z.enum(['reference_budget_etat']).optional(),
  factice,
}).refine((i) => i.nature !== 'projection' || (i.hypotheses && i.hypotheses.length > 0), {
  message: 'une projection doit exposer ses hypothèses',
  path: ['hypotheses'],
})
export type Indicateur = z.infer<typeof Indicateur>

export const Argument = z.object({
  texte: z.string().min(1),
  nature: NatureArgument,
  source_ids: z.array(id),
}).refine((a) => a.nature === 'valeur' || a.source_ids.length > 0, {
  message: 'un argument « fait » ou « projection » doit citer au moins une source',
  path: ['source_ids'],
})
export type Argument = z.infer<typeof Argument>

export const ValeurPosition = z.union([
  z.literal(-2), z.literal(-1), z.literal(0), z.literal(1), z.literal(2),
])
export type ValeurPosition = z.infer<typeof ValeurPosition>

export const StatutPosition = z.enum(['verifie', 'a_verifier', 'non_positionne'])

export const Position = z.object({
  candidat_id: id,
  valeur: ValeurPosition.nullable(),
  /** D'où vient la position : promesse (programme/déclaration) ou vote réel. */
  origine: z.enum(['programme', 'declaration', 'vote']).optional(),
  /** Vrai si la position est celle du parti, utilisée faute de programme du candidat. */
  via_parti: z.boolean().default(false),
  proposition_anonymisee: z.string().optional(),
  citation_courte: z.string().optional(),
  source_ids: z.array(id),
  date: dateISO.optional(),
  statut: StatutPosition,
  factice,
}).superRefine((p, ctx) => {
  if (p.citation_courte && p.citation_courte.trim().split(/\s+/).length > 15) {
    ctx.addIssue({ code: 'custom', message: 'citation_courte : 15 mots maximum', path: ['citation_courte'] })
  }
  if (p.statut === 'non_positionne' && p.valeur !== null) {
    ctx.addIssue({ code: 'custom', message: 'non_positionne implique valeur = null', path: ['valeur'] })
  }
  if (p.statut === 'verifie') {
    if (p.valeur === null) ctx.addIssue({ code: 'custom', message: 'une position vérifiée doit avoir une valeur', path: ['valeur'] })
    if (p.source_ids.length === 0) ctx.addIssue({ code: 'custom', message: 'une position vérifiée doit citer une source primaire', path: ['source_ids'] })
    if (!p.date) ctx.addIssue({ code: 'custom', message: 'une position vérifiée doit être datée', path: ['date'] })
    if (!p.origine) ctx.addIssue({ code: 'custom', message: 'une position vérifiée doit indiquer son origine', path: ['origine'] })
    if (!p.proposition_anonymisee) ctx.addIssue({ code: 'custom', message: 'une position vérifiée doit avoir une proposition anonymisée', path: ['proposition_anonymisee'] })
  }
})
export type Position = z.infer<typeof Position>

export const CoutEstime = z.object({
  min: z.number(),
  max: z.number(),
  unite: z.string().min(1), // ex. "Md€/an"
  source_ids: z.array(id).min(1, 'un coût estimé doit être sourcé'),
  note: z.string().optional(),
}).refine((c) => c.min <= c.max, { message: 'min > max', path: ['min'] })

export const Consensus = z.enum(['fort', 'partiel', 'divise', 'non_applicable'])

export const Question = z.object({
  id,
  theme_id: id,
  intitule: z.string().min(1),
  contexte: z.string().min(1),
  indicateurs: z.array(id),
  question_estimation: z.object({
    indicateur_id: id,
    enonce: z.string().min(1),
    /** période de la série utilisée pour la réponse (par défaut : la plus récente) */
    periode: z.string().optional(),
  }).nullable().optional(),
  arguments_pour: z.array(Argument).min(2, 'au moins 2 arguments « pour »'),
  arguments_contre: z.array(Argument).min(2, 'au moins 2 arguments « contre »'),
  consensus_experts: Consensus,
  consensus_note: z.string(),
  consensus_source_ids: z.array(id).default([]),
  cout_estime: CoutEstime.nullable(),
  arbitrage_avec: z.array(id).default([]),
  positions: z.array(Position),
  date_maj: dateISO,
  factice,
})
export type Question = z.infer<typeof Question>

export const ThemesFile = z.array(Theme)
export const CandidatsFile = z.array(Candidat)
export const SourcesFile = z.array(Source)

/** Ensemble du contenu, une fois chargé. */
export interface ContentBundle {
  themes: Theme[]
  candidats: Candidat[]
  sources: Source[]
  indicateurs: Indicateur[]
  questions: Question[]
}

/** Groupe d'une position : un vote réel est distinct d'une promesse (programme, déclaration, ou sans origine). */
export function groupePosition(p: Pick<Position, 'origine'>): 'vote' | 'promesse' {
  return p.origine === 'vote' ? 'vote' : 'promesse'
}

/** Type de source exigé pour chaque origine de position vérifiée. */
const TYPE_SOURCE_ORIGINE = {
  programme: 'programme',
  declaration: 'declaration',
  vote: 'vote_parlementaire',
} as const satisfies Record<NonNullable<Position['origine']>, z.infer<typeof SourceType>>

export interface ValidationIssue {
  niveau: 'erreur' | 'avertissement'
  fichier: string
  message: string
}

/**
 * Contrôles croisés (références entre fichiers). Les erreurs font échouer le build.
 * `strict` : refuse aussi tout contenu marqué `factice` (à activer à partir de la phase 3).
 */
export function validateBundle(b: ContentBundle, opts: { strict?: boolean } = {}): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const err = (fichier: string, message: string) => issues.push({ niveau: 'erreur', fichier, message })
  const warn = (fichier: string, message: string) => issues.push({ niveau: 'avertissement', fichier, message })

  const dup = (arr: { id: string }[], fichier: string) => {
    const seen = new Set<string>()
    for (const x of arr) {
      if (seen.has(x.id)) err(fichier, `id en double : ${x.id}`)
      seen.add(x.id)
    }
  }
  dup(b.themes, 'themes.json')
  dup(b.candidats, 'candidats.json')
  dup(b.sources, 'sources.json')
  dup(b.indicateurs, 'indicateurs/*')
  dup(b.questions, 'questions/*')

  const sources = new Set(b.sources.map((s) => s.id))
  const typeSource = new Map(b.sources.map((s) => [s.id, s.type]))
  /** Vrai si toutes les sources citées (connues) sont de la presse : interdit pour un chiffre. */
  const quePresse = (ids: string[]) => {
    const types = ids.map((s) => typeSource.get(s)).filter((t) => t !== undefined)
    return types.length > 0 && types.every((t) => t === 'presse')
  }
  const themes = new Set(b.themes.map((t) => t.id))
  const candidats = new Map(b.candidats.map((c) => [c.id, c]))
  const indicateurs = new Map(b.indicateurs.map((i) => [i.id, i]))
  const questions = new Set(b.questions.map((q) => q.id))
  const used = new Set<string>()

  const checkSources = (fichier: string, ids: string[], ctx: string) => {
    for (const s of ids) {
      used.add(s)
      if (!sources.has(s)) err(fichier, `${ctx} : source inconnue « ${s} »`)
    }
  }

  for (const c of b.candidats) {
    const f = `candidats.json#${c.id}`
    checkSources(f, c.statut_source_ids, 'statut de déclaration')
    if (c.type === 'candidat' && c.statut_declaration !== 'sans_objet' && c.statut_source_ids.length === 0 && !c.factice)
      err(f, 'le statut de déclaration d’un candidat doit être sourcé')
    if (c.parti_id && !candidats.has(c.parti_id)) err(f, `parti inconnu « ${c.parti_id} »`)
    if (c.parti_id && candidats.get(c.parti_id)?.type !== 'parti') err(f, `« ${c.parti_id} » n'est pas un parti`)
  }

  for (const i of b.indicateurs) {
    const f = `indicateurs/${i.id}`
    checkSources(f, i.source_ids, 'indicateur')
    if (quePresse(i.source_ids)) err(f, 'un chiffre ne peut pas reposer sur la seule presse : citer la source d’origine (organisme, rapport…)')
    for (const c of i.comparaisons_ue ?? []) {
      checkSources(f, [c.source_id], `comparaison ${c.pays}`)
      if (quePresse([c.source_id])) err(f, `comparaison ${c.pays} : un chiffre ne peut pas reposer sur la seule presse`)
    }
  }
  const roles = new Map<string, string[]>()
  for (const i of b.indicateurs) if (i.role) roles.set(i.role, [...(roles.get(i.role) ?? []), i.id])
  for (const [role, ids] of roles)
    if (ids.length > 1) err('indicateurs/*', `rôle « ${role} » porté par plusieurs indicateurs (${ids.join(', ')}) : un seul autorisé`)

  /** Textes qui identifieraient l'auteur d'une proposition pendant la phase à l'aveugle. */
  // Nom, id ou groupe cherché comme mot entier, sans tenir compte de la casse (« A » ne doit pas
  // correspondre à chaque « a » du texte).
  const echapper = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const nomsInterdits = b.candidats.flatMap((c) => [c.id, c.nom, ...(c.groupe_an ? [c.groupe_an] : [])])
    .map((n) => n.trim()).filter((n) => n.length > 0)
    .map((n) => ({ n, re: new RegExp(`(^|[^\\p{L}\\p{N}_])${echapper(n)}($|[^\\p{L}\\p{N}_])`, 'iu') }))
  const motParti = /(^|[^\p{L}])partis?([^\p{L}]|$)/iu

  for (const q of b.questions) {
    const f = `questions/${q.id}`
    if (!themes.has(q.theme_id)) err(f, `thème inconnu « ${q.theme_id} »`)
    for (const i of q.indicateurs) if (!indicateurs.has(i)) err(f, `indicateur inconnu « ${i} »`)
    if (q.question_estimation) {
      const ind = indicateurs.get(q.question_estimation.indicateur_id)
      if (!ind) err(f, `estimation : indicateur inconnu « ${q.question_estimation.indicateur_id} »`)
      else if (!q.indicateurs.includes(ind.id)) err(f, `estimation : l'indicateur « ${ind.id} » doit figurer dans la liste des indicateurs`)
      else if (q.question_estimation.periode && !ind.serie.some((p) => p.periode === q.question_estimation!.periode))
        err(f, `estimation : période « ${q.question_estimation.periode} » absente de la série`)
    }
    q.arguments_pour.forEach((a, k) => checkSources(f, a.source_ids, `argument pour #${k + 1}`))
    q.arguments_contre.forEach((a, k) => checkSources(f, a.source_ids, `argument contre #${k + 1}`))
    checkSources(f, q.consensus_source_ids, 'consensus')
    if (q.consensus_experts !== 'non_applicable' && q.consensus_source_ids.length === 0)
      err(f, 'un consensus d’experts (fort/partiel/divisé) doit être sourcé')
    if (q.cout_estime) {
      checkSources(f, q.cout_estime.source_ids, 'coût estimé')
      if (quePresse(q.cout_estime.source_ids)) err(f, 'coût estimé : un chiffre ne peut pas reposer sur la seule presse')
    }
    for (const a of q.arbitrage_avec) {
      if (a === q.id) err(f, 'arbitrage_avec ne peut pas se référencer lui-même')
      else if (!questions.has(a)) warn(f, `arbitrage_avec : question « ${a} » pas encore rédigée`)
    }
    // Au plus UNE promesse (programme / déclaration, ou position sans origine) et UN vote par candidat :
    // un vote passé reste distinct d'une promesse (cahier §7). Voir positionRetenue (engine/util.ts).
    const vus = new Set<string>()
    for (const p of q.positions) {
      if (!candidats.has(p.candidat_id)) err(f, `position : candidat inconnu « ${p.candidat_id} »`)
      const cle = `${p.candidat_id}|${groupePosition(p)}`
      if (vus.has(cle))
        err(f, `position en double pour « ${p.candidat_id} » (au plus une promesse et un vote par candidat)`)
      vus.add(cle)
      checkSources(f, p.source_ids, `position ${p.candidat_id}`)
      if (p.statut === 'a_verifier') warn(f, `position ${p.candidat_id} à vérifier`)

      // Source primaire (cahier §1.1) : programme, déclaration datée ou vote au Parlement, cohérente avec l'origine.
      if (p.statut === 'verifie') {
        const types = new Set(p.source_ids.map((s) => typeSource.get(s)).filter((t) => t !== undefined))
        if (![...types].some((t) => t === 'programme' || t === 'declaration' || t === 'vote_parlementaire'))
          err(f, `position ${p.candidat_id} : une position vérifiée doit citer une source primaire (programme, déclaration ou vote parlementaire)`)
        else if (p.origine && !types.has(TYPE_SOURCE_ORIGINE[p.origine]))
          err(f, `position ${p.candidat_id} : origine « ${p.origine} » sans source de type « ${TYPE_SOURCE_ORIGINE[p.origine]} »`)
      }

      // Anonymat de la proposition pendant la phase à l'aveugle.
      const texte = p.proposition_anonymisee?.trim()
      if (texte) {
        for (const { n, re } of nomsInterdits)
          if (re.test(texte)) err(f, `position ${p.candidat_id} : la proposition anonymisée contient « ${n} »`)
        if (motParti.test(texte)) warn(f, `position ${p.candidat_id} : la proposition anonymisée mentionne un parti (indice possible sur son auteur)`)
      }

      // Position reprise du parti : le parti doit avoir la même position, avec le même texte,
      // sinon la phase à l'aveugle affiche deux propositions et laisse deviner le lien.
      if (p.via_parti) {
        const c = candidats.get(p.candidat_id)
        const partiId = c?.type === 'candidat' ? c.parti_id : undefined
        if (c && !partiId) err(f, `position ${p.candidat_id} : via_parti sans parti de rattachement (parti_id)`)
        else if (partiId) {
          const pp = q.positions.find((x) => x.candidat_id === partiId && groupePosition(x) === groupePosition(p))
          if (!pp) err(f, `position ${p.candidat_id} : via_parti, mais le parti « ${partiId} » n'a pas de position correspondante`)
          else {
            if (pp.valeur !== p.valeur || pp.statut !== p.statut)
              err(f, `position ${p.candidat_id} : via_parti, mais valeur ou statut différent de la position du parti « ${partiId} »`)
            if ((pp.proposition_anonymisee ?? '').trim() !== (texte ?? ''))
              err(f, `position ${p.candidat_id} : via_parti, la proposition anonymisée doit être identique à celle du parti « ${partiId} »`)
          }
        }
      }
    }
    // Même niveau d'effort pour chacun (cahier §7) : une entrée par candidat et par parti du registre,
    // `non_positionne` si aucune source n'a été trouvée (un oubli ne doit pas passer pour une absence de position).
    for (const c of b.candidats)
      if (!q.positions.some((p) => p.candidat_id === c.id))
        err(f, `aucune position pour « ${c.id} » : ajouter une entrée (statut non_positionne si aucune source)`)
    // Équilibre des arguments (longueur comparable) : avertissement si un camp est 1,5× plus long que l'autre.
    const len = (xs: { texte: string }[]) => xs.reduce((s, a) => s + a.texte.length, 0)
    const lp = len(q.arguments_pour), lc = len(q.arguments_contre)
    if (Math.max(lp, lc) > 1.5 * Math.min(lp, lc)) warn(f, `déséquilibre de longueur des arguments (pour ${lp} car., contre ${lc} car.)`)
    if (q.arguments_pour.length !== q.arguments_contre.length) warn(f, `nombre d'arguments déséquilibré (${q.arguments_pour.length} pour / ${q.arguments_contre.length} contre)`)
  }

  for (const s of b.sources) if (!used.has(s.id)) warn('sources.json', `source non utilisée : ${s.id}`)

  if (opts.strict) {
    const all: { id: string; factice?: true }[] = [...b.themes, ...b.candidats, ...b.sources, ...b.indicateurs, ...b.questions]
    for (const x of all) if (x.factice) err('*', `contenu FACTICE interdit en mode strict : ${x.id}`)
    for (const q of b.questions)
      for (const p of q.positions)
        if (p.factice) err(`questions/${q.id}`, `position FACTICE interdite en mode strict : ${p.candidat_id}`)
  }
  return issues
}
