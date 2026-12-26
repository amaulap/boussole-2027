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
  /** Regroupe les questions sur la carte, avec un titre court et un pictogramme. L'ordre fixe celui du parcours. */
  chapitres: z.array(z.object({
    titre: z.string().min(1),
    questions: z.array(z.object({ id, court: z.string().min(1), icone: z.string().min(1) })).min(1),
  })).optional(),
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
  /** Ce que ce camp déduit des faits : affiché à part, jamais sous l'étiquette « Fait ». */
  conclusion: z.string().min(1).optional(),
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

/** Terme du lexique : définition simple et sourcée, affichée au clic sur le mot et sur la page Lexique. */
export const Terme = z.object({
  id,
  terme: z.string().min(1),
  /** Autres écritures reconnues dans les textes (pluriels, sigles…). Le terme lui-même est toujours reconnu. */
  variantes: z.array(z.string().min(1)).default([]),
  definition: z.string().min(1),
  /** « Pourquoi ça compte » : le lien avec les questions, en une phrase. */
  pourquoi: z.string().min(1),
  theme_ids: z.array(id).min(1),
  source_ids: z.array(id).min(1, 'une définition doit citer au moins une source'),
  factice,
})
export type Terme = z.infer<typeof Terme>
export const LexiqueFile = z.array(Terme)

/**
 * Le pochoir d'un sujet : les angles sous lesquels tout sujet doit être regardé, toujours dans cet ordre.
 * Un angle sans carte donne un avertissement à la validation : c'est la liste de contrôle « vu dans tous les sens ».
 */
export const ANGLES = [
  { id: 'fonctionnement', titre: 'Comment ça marche ?' },
  { id: 'origine', titre: 'Comment en est-on arrivé là ?' },
  { id: 'enjeu', titre: 'Pourquoi c’est grave, ou pas ?' },
  { id: 'qui', titre: 'Qui y gagne, qui y perd ?' },
  { id: 'solutions', titre: 'Que peut-on faire, et à quel prix ?' },
  { id: 'decision', titre: 'Où en est la décision ?' },
  { id: 'ailleurs', titre: 'Et ailleurs ?' },
  { id: 'idees_recues', titre: '« J’ai entendu que… »' },
  { id: 'desaccords', titre: 'Qui n’est pas d’accord ?' },
] as const

/** Carte « Creuser » : UNE question, une réponse courte et sourcée, puis d'autres cartes. Partagée entre les sujets. */
export const Carte = z.object({
  id,
  angle: z.enum(ANGLES.map((a) => a.id)),
  question: z.string().min(1),
  en_bref: z.string().min(1),
  points: z.array(z.string().min(1)).min(1).max(6, 'une carte se lit en une minute : 6 points au plus'),
  /** Thèses opposées, quand la question divise : jamais une seule. */
  camps: z.array(z.object({ titre: z.string().min(1), texte: z.string().min(1) })).min(2).optional(),
  /** Graphiques montrés dans la carte, quand une courbe se lit mieux qu'une liste de chiffres. */
  indicateur_ids: z.array(id).max(2, 'une carte montre 2 graphiques au plus').default([]),
  source_ids: z.array(id).min(1, 'une carte doit citer au moins une source'),
  suite: z.array(id).default([]),
  factice,
})
export type Carte = z.infer<typeof Carte>
export const CartesFile = z.array(Carte)

const pariCommun = { id, indicateur_id: id, enonce: z.string().min(1), /** Ce que la réponse veut dire. */ lecon: z.string().min(1), /** Cartes proposées une fois la réponse connue. */ cartes: z.array(id).default([]) }
/** Un pari : le joueur devine, puis le schéma donne la réponse. */
export const Pari = z.discriminatedUnion('type', [
  /** Deviner une valeur avec un curseur. */
  z.object({ type: z.literal('curseur'), ...pariCommun, periode: z.string().min(1), min: z.number(), max: z.number(), pas: z.number().positive() }),
  /** Dessiner la fin d'une courbe : tout ce qui suit `cache_apres` est caché. */
  z.object({
    type: z.literal('courbe'), ...pariCommun, cache_apres: z.string().min(1), min: z.number(), max: z.number(),
    /** Affiche l'opposé de la série (ex. un solde négatif montré comme un déficit positif). */
    inverser: z.boolean().default(false),
    libelle: z.string().min(1),
    repere: z.object({ valeur: z.number(), libelle: z.string().min(1) }).optional(),
  }),
  /** Placer la France dans le classement européen de l'indicateur. */
  z.object({ type: z.literal('classement'), ...pariCommun, periode: z.string().min(1) }),
])
export type Pari = z.infer<typeof Pari>

/** Une mesure budgétaire réelle, chiffrée par une source, avec son revers ET son intérêt. */
export const Mesure = z.object({
  id,
  titre: z.string().min(1),
  /** Ce que la mesure change exactement : point de départ, point d'arrivée, périmètre. Pas de « réduire » sans chiffre. */
  cadre: z.string().min(1),
  type: z.enum(['depense', 'recette']),
  /** Milliards d'euros par an (min = max si la source donne un seul montant). */
  min: z.number().positive(),
  max: z.number().positive(),
  /** Quand et comment le montant est atteint (« par an, en 2032 », « brut, en 2027 »…). */
  horizon: z.string().min(1),
  public: z.string().min(1),
  /** Les trois questions que tout chiffre fait naître. Absente, chacune donne un avertissement à la validation. */
  personnes: z.string().min(1).optional(),
  calcul: z.string().min(1).optional(),
  non_compte: z.string().min(1).optional(),
  revers: z.string().min(1),
  interet: z.string().min(1),
  /** Cartes qui répondent aux questions que cette mesure fait naître. */
  cartes: z.array(id).default([]),
  source_ids: z.array(id).min(1),
}).refine((m) => m.min <= m.max, { message: 'min > max', path: ['min'] })

/** Jeu « trouve de quoi ramener le déficit à l'objectif » avec des mesures réelles. */
export const Simulateur = z.object({
  type: z.literal('mesures'),
  solde_id: id,
  periode: z.string().min(1),
  objectif: z.number(),
  /** Montant du déficit de la même période, pour convertir les points de PIB en milliards. */
  deficit_mds: z.number().positive(),
  source_ids: z.array(id).min(1),
  mesures: z.array(Mesure).min(4),
  /** Ce que le calcul ignore (obligatoire : une addition ne doit pas passer pour une prévision). */
  limites: z.string().min(1),
})
export type Simulateur = z.infer<typeof Simulateur>

/** Parcours interactif d'une question (paris, repères, simulateur, débat). Absent : parcours classique. */
/** Comparaison de chemins complets issus d'une même étude (scénarios), sur des critères communs. */
export const Voies = z.object({
  titre: z.string().min(1),
  intro: z.string().min(1),
  criteres: z.array(z.object({ libelle: z.string().min(1), unite: z.string().min(1),
    /** Détail affiché sous le nom : année, champ, base de calcul. L'unité, elle, reste courte. */
    precision: z.string().min(1).optional(), aujourdhui: z.number().optional(),
    /** Donnée d'une autre nature que les barres : écrite en texte, à part, pour ne pas inviter à comparer les longueurs. */
    a_part: z.literal(true).optional() })).min(1),
  options: z.array(z.object({
    id, titre: z.string().min(1), cadre: z.string().min(1),
    /** Une valeur par critère, dans le même ordre. Un critère qui a une valeur négative s'affiche avec son signe, sans barre. */
    valeurs: z.array(z.number()).min(1),
    revers: z.string().min(1), interet: z.string().min(1), cartes: z.array(id).default([]),
  })).min(2),
  limites: z.string().min(1),
  source_ids: z.array(id).min(1),
})
export type Voies = z.infer<typeof Voies>

/** Carte de France des lieux d'un sujet. Un lieu peut cumuler plusieurs statuts (réacteurs en service et projets). */
export const Lieu = z.object({
  id, nom: z.string().min(1),
  lat: z.number().min(41).max(51.5), lon: z.number().min(-5.5).max(9.8),
  /** Petit écart de dessin, quand deux lieux se chevauchent. */
  decalage: z.object({ x: z.number(), y: z.number() }).optional(),
  groupes: z.array(z.object({
    statut: z.enum(['en_service', 'decide', 'etude']),
    nombre: z.number().int().positive().optional(),
    details: z.array(z.string().min(1)).min(1),
  })).min(1),
})
export type Lieu = z.infer<typeof Lieu>
export const Lieux = z.object({
  titre: z.string().min(1), intro: z.string().min(1), limites: z.string().min(1),
  /** Nombre montré en exemple dans la légende, par statut. */
  legende: z.object({ en_service: z.number().optional(), decide: z.number().optional(), etude: z.number().optional() }).optional(),
  lieux: z.array(Lieu).min(1), source_ids: z.array(id).min(1),
})
export type Lieux = z.infer<typeof Lieux>

export const ParcoursInteractif = z.object({
  /** L'enjeu en quelques phrases simples, sans dévoiler la réponse des paris. */
  enjeu: z.string().min(1),
  /** Le premier pari est obligatoire, les suivants sont facultatifs. */
  paris: z.array(Pari).min(1),
  reperes: z.array(z.object({ texte: z.string().min(1), source_ids: z.array(id).min(1), cartes: z.array(id).default([]) })).min(1),
  simulateur: Simulateur.optional(),
  voies: Voies.optional(),
  lieux: Lieux.optional(),
  /** Cartes « Creuser » du sujet, rangées par angle (voir ANGLES). */
  cartes: z.array(id).default([]),
  /** Arguments face à face : indices (à partir de 0) dans arguments_pour et arguments_contre. */
  debat: z.array(z.object({
    sujet: z.string().min(1),
    pour: z.number().int().min(0), accroche_pour: z.string().min(1),
    contre: z.number().int().min(0), accroche_contre: z.string().min(1),
    cartes: z.array(id).default([]),
  })).min(2),
})
export type ParcoursInteractif = z.infer<typeof ParcoursInteractif>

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
  parcours: ParcoursInteractif.optional(),
  date_maj: dateISO,
  /** à augmenter quand la fiche change deux fois le même jour : la date seule ne le dirait pas */
  revision: z.number().int().positive().optional(),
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
  lexique?: Terme[]
  cartes?: Carte[]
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

/** Contrôles du parcours interactif : données présentes, réponse non dévoilée, débat complet. */
function validerParcours(
  q: Question,
  p: ParcoursInteractif,
  indicateurs: Map<string, Indicateur>,
  err: (message: string) => void,
  sourcer: (ids: string[], ctx: string) => void,
) {
  const ids = new Set<string>()
  const valeurs: number[] = []
  for (const pari of p.paris) {
    const ctx = `pari « ${pari.id} »`
    if (ids.has(pari.id)) err(`${ctx} : id en double`)
    ids.add(pari.id)
    const ind = indicateurs.get(pari.indicateur_id)
    if (!ind) { err(`${ctx} : indicateur inconnu « ${pari.indicateur_id} »`); continue }
    if (!q.indicateurs.includes(ind.id)) err(`${ctx} : l'indicateur doit figurer dans la liste des indicateurs`)
    if (pari.type === 'courbe') {
      const k = ind.serie.findIndex((x) => x.periode === pari.cache_apres)
      if (k < 1 || k >= ind.serie.length - 1) err(`${ctx} : il faut au moins deux points visibles et un point caché`)
      const signe = pari.inverser ? -1 : 1
      if (ind.serie.some((x) => x.valeur * signe < pari.min || x.valeur * signe > pari.max)) err(`${ctx} : une valeur sort de l'échelle`)
      continue
    }
    const point = ind.serie.find((x) => x.periode === pari.periode)
    if (!point) { err(`${ctx} : période « ${pari.periode} » absente de la série`); continue }
    if (pari.type === 'curseur') {
      if (point.valeur < pari.min || point.valeur > pari.max) err(`${ctx} : la réponse sort de l'échelle du curseur`)
      valeurs.push(point.valeur)
    } else if ((ind.comparaisons_ue ?? []).filter((c) => c.periode === pari.periode && c.pays !== 'FR').length < 2)
      err(`${ctx} : au moins deux comparaisons sont nécessaires à la période « ${pari.periode} »`)
  }
  if (p.paris[0].type !== 'curseur') err('le premier pari (obligatoire) doit être un curseur')
  const visible = [q.intitule, p.enjeu, ...p.paris.map((x) => x.enonce)].join(' ').match(/\d+(?:,\d+)?/g)?.map(String) ?? []
  for (const v of valeurs)
    if (visible.includes(String(v).replace('.', ','))) err(`parcours : l'enjeu ou un énoncé dévoile la réponse d'un pari (${v})`)

  p.reperes.forEach((r, k) => sourcer(r.source_ids, `repère #${k + 1}`))
  if (p.simulateur) {
    const s = p.simulateur
    sourcer(s.source_ids, 'simulateur')
    if (!indicateurs.get(s.solde_id)?.serie.some((x) => x.periode === s.periode)) err(`simulateur : « ${s.solde_id} » sans valeur pour « ${s.periode} »`)
    for (const m of s.mesures) sourcer(m.source_ids, `mesure « ${m.id} »`)
    if (new Set(s.mesures.map((m) => m.id)).size !== s.mesures.length) err('simulateur : mesure en double')
    // Neutralité : autant de choix d'un côté que de l'autre.
    if (s.mesures.filter((m) => m.type === 'depense').length * 2 !== s.mesures.length) err('simulateur : il faut autant de baisses de dépenses que de hausses de recettes')
  }
  if (p.lieux) sourcer(p.lieux.source_ids, 'lieux')
  if (p.voies) {
    sourcer(p.voies.source_ids, 'voies')
    for (const o of p.voies.options)
      if (o.valeurs.length !== p.voies.criteres.length) err(`voie « ${o.id} » : il faut une valeur par critère`)
  }
  // Chaque argument apparaît une fois et une seule : le face-à-face ne doit en faire disparaître aucun.
  for (const [camp, n] of [['pour', q.arguments_pour.length], ['contre', q.arguments_contre.length]] as const) {
    const vus = p.debat.map((d) => d[camp]).sort((a, b) => a - b)
    if (vus.length !== n || vus.some((x, k) => x !== k)) err(`débat : chaque argument « ${camp} » doit apparaître une fois et une seule`)
  }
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
  dup(b.sources, 'sources/*')
  dup(b.indicateurs, 'indicateurs/*')
  dup(b.questions, 'questions/*')
  dup(b.lexique ?? [], 'lexique.json')
  dup(b.cartes ?? [], 'cartes.json')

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

  for (const t of b.themes) {
    if (!t.chapitres) continue
    const rangees = t.chapitres.flatMap((c) => c.questions.map((q) => q.id))
    const duTheme = b.questions.filter((q) => q.theme_id === t.id).map((q) => q.id)
    for (const x of rangees) if (!duTheme.includes(x)) err(`themes.json#${t.id}`, `chapitre : question inconnue dans ce thème « ${x} »`)
    for (const x of duTheme) if (rangees.filter((y) => y === x).length !== 1) err(`themes.json#${t.id}`, `la question « ${x} » doit être dans un chapitre, et un seul`)
  }

  const cartes = new Map((b.cartes ?? []).map((c) => [c.id, c]))
  const citees = new Set<string>()
  const checkCartes = (fichier: string, ids: string[], ctx: string) => {
    for (const x of ids) {
      citees.add(x)
      if (!cartes.has(x)) err(fichier, `${ctx} : carte inconnue « ${x} »`)
    }
  }
  for (const c of cartes.values()) {
    const f = `cartes.json#${c.id}`
    checkSources(f, c.source_ids, 'carte')
    if (quePresse(c.source_ids)) err(f, 'une carte ne peut pas reposer sur la seule presse')
    checkCartes(f, c.suite, 'suite')
    for (const i of c.indicateur_ids) if (!indicateurs.has(i)) err(f, `indicateur inconnu « ${i} »`)
    if (c.suite.includes(c.id)) err(f, 'une carte ne peut pas mener à elle-même')
  }

  const ecritures = new Map<string, string>()
  for (const t of b.lexique ?? []) {
    const f = `lexique.json#${t.id}`
    checkSources(f, t.source_ids, 'définition')
    if (quePresse(t.source_ids)) err(f, 'une définition ne peut pas reposer sur la seule presse')
    for (const th of t.theme_ids) if (!themes.has(th)) err(f, `thème inconnu « ${th} »`)
    for (const e of new Set([t.terme, ...t.variantes].map((x) => x.toLowerCase()))) {
      const autre = ecritures.get(e)
      if (autre) err(f, `« ${e} » est déjà défini par « ${autre} »`)
      ecritures.set(e, t.id)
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
    if (q.parcours) validerParcours(q, q.parcours, indicateurs, (m) => err(f, m), (ids, ctx) => {
      checkSources(f, ids, ctx)
      if (quePresse(ids)) err(f, `${ctx} : un chiffre ne peut pas reposer sur la seule presse`)
    })
    if (q.parcours) {
      checkCartes(f, q.parcours.cartes, 'parcours')
      for (const m of q.parcours.simulateur?.mesures ?? []) {
        checkCartes(f, m.cartes, `mesure « ${m.id} »`)
        for (const [cle, quoi] of [['personnes', 'combien de personnes'], ['calcul', 'd’où vient le chiffre'], ['non_compte', 'ce que le chiffre ne compte pas']] as const)
          if (!m[cle]) warn(f, `mesure « ${m.id} » : ne dit pas ${quoi}`)
      }
      for (const p of q.parcours.paris) checkCartes(f, p.cartes, `pari « ${p.id} »`)
      q.parcours.reperes.forEach((r, k) => checkCartes(f, r.cartes, `repère #${k + 1}`))
      q.parcours.debat.forEach((d) => checkCartes(f, d.cartes, `débat « ${d.sujet} »`))
      for (const o of q.parcours.voies?.options ?? []) checkCartes(f, o.cartes, `voie « ${o.id} »`)
      const couverts = new Set(q.parcours.cartes.map((x) => cartes.get(x)?.angle))
      for (const a of ANGLES) if (!couverts.has(a.id)) warn(f, `angle sans carte : ${a.titre}`)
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

  for (const c of cartes.keys()) if (!citees.has(c)) warn('cartes.json', `carte que rien n'ouvre : ${c}`)
  for (const s of b.sources) if (!used.has(s.id)) warn('sources/*', `source non utilisée : ${s.id}`)

  if (opts.strict) {
    const all: { id: string; factice?: true }[] = [...b.themes, ...b.candidats, ...b.sources, ...b.indicateurs, ...b.questions, ...(b.lexique ?? []), ...(b.cartes ?? [])]
    for (const x of all) if (x.factice) err('*', `contenu FACTICE interdit en mode strict : ${x.id}`)
    for (const q of b.questions)
      for (const p of q.positions)
        if (p.factice) err(`questions/${q.id}`, `position FACTICE interdite en mode strict : ${p.candidat_id}`)
  }
  return issues
}
