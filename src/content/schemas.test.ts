/**
 * Un test par règle de schemas.ts / validateBundle / parseContent.
 * Base : un petit contenu valide (0 erreur, 0 avertissement), que chaque test altère d'une seule façon.
 */
import { describe, expect, it } from 'vitest'
import {
  Argument, Candidat, ComparaisonUE, CoutEstime, Indicateur, Position, Question, Source, Theme,
  validateBundle, type ContentBundle,
} from './schemas'
import { parseContent, type RawContent } from './parse'

/* ---------- données de base (non factices, pour tester le mode strict à part) ---------- */

const source = (id: string, type = 'statistique_officielle') => ({
  id, organisme: 'Organisme test', titre: 'Titre test', url: `https://example.org/test/${id}`,
  date_consultation: '2026-12-01', type,
})

const argu = (nature: 'fait' | 'projection' | 'valeur', texte = 'Argument de test de longueur fixe.') => ({
  texte, nature, source_ids: nature === 'valeur' ? [] : ['s1'],
})

const positionVerifiee = (candidat_id: string, valeur: number = 1) => ({
  candidat_id, valeur, origine: 'programme', proposition_anonymisee: 'Proposition test',
  source_ids: ['s2'], date: '2026-12-01', statut: 'verifie',
})

function baseRaw() {
  return {
    themes: [{ id: 'th', titre: 'Thème', description: 'Desc', icone: 'x', ordre: 1 }],
    candidats: [
      { id: 'parti_p', type: 'parti', nom: 'Parti P', statut_declaration: 'sans_objet', statut_source_ids: [], date_maj: '2026-12-01' },
      { id: 'cand_a', type: 'candidat', nom: 'A', parti_id: 'parti_p', statut_declaration: 'declare', statut_source_ids: ['s2'], date_maj: '2026-12-01' },
    ],
    // s2 : programme officiel (source primaire des positions vérifiées)
    sources: { 'sources/test.json': [source('s1'), source('s2', 'programme')] } as Record<string, unknown[]>,
    indicateurs: {
      'indicateurs/ind1.json': {
        id: 'ind1', titre: 'Indicateur', unite: 'u', serie: [{ periode: '2024', valeur: 1 }],
        source_ids: ['s1'], nature: 'fait', note_methodo: 'Note',
        comparaisons_ue: [{ pays: 'DE', valeur: 1, periode: '2024', source_id: 's1' }],
      } as Record<string, unknown>,
    } as Record<string, Record<string, unknown>>,
    questions: {
      'questions/q1.json': {
        id: 'q1', theme_id: 'th', intitule: 'Intitulé ?', contexte: 'Contexte',
        indicateurs: ['ind1'],
        question_estimation: { indicateur_id: 'ind1', enonce: 'Combien ?', periode: '2024' },
        arguments_pour: [argu('fait'), argu('valeur')],
        arguments_contre: [argu('projection'), argu('valeur')],
        consensus_experts: 'partiel', consensus_note: 'Note', consensus_source_ids: ['s1'],
        cout_estime: { min: 1, max: 2, unite: 'Md€/an', source_ids: ['s1'] },
        arbitrage_avec: [],
        positions: [positionVerifiee('cand_a'), positionVerifiee('parti_p', -1)],
        date_maj: '2026-12-01',
      } as Record<string, unknown>,
    } as Record<string, Record<string, unknown>>,
  }
}

type Raw = ReturnType<typeof baseRaw>
const srcs = (r: Raw) => r.sources['sources/test.json'] as Record<string, unknown>[]
const q1 = (r: Raw) => r.questions['questions/q1.json'] as Record<string, any>
const ind1 = (r: Raw) => r.indicateurs['indicateurs/ind1.json'] as Record<string, any>

function analyser(modif: (r: Raw) => void = () => {}, opts: { strict?: boolean } = {}) {
  const r = baseRaw()
  modif(r)
  return parseContent(r as RawContent, opts)
}
const erreurs = (modif?: (r: Raw) => void, opts?: { strict?: boolean }) =>
  analyser(modif, opts).issues.filter((i) => i.niveau === 'erreur').map((i) => `${i.fichier} : ${i.message}`)
const avertissements = (modif?: (r: Raw) => void) =>
  analyser(modif).issues.filter((i) => i.niveau === 'avertissement').map((i) => `${i.fichier} : ${i.message}`)

/** Vérifie qu'exactement une erreur contenant `motif` est produite. */
function expectErreur(modif: (r: Raw) => void, motif: string | RegExp, opts?: { strict?: boolean }) {
  const e = erreurs(modif, opts)
  expect(e.some((m) => (typeof motif === 'string' ? m.includes(motif) : motif.test(m))), e.join('\n') || '(aucune erreur)').toBe(true)
}

/* ---------- tests ---------- */

describe('contenu de base', () => {
  it('est valide, sans erreur ni avertissement', () => {
    expect(analyser().issues).toEqual([])
  })
  it('applique les valeurs par défaut (via_parti, arbitrage_avec…)', () => {
    const { bundle } = analyser((r) => { delete q1(r).arbitrage_avec })
    expect(bundle.questions[0].arbitrage_avec).toEqual([])
    expect(bundle.questions[0].positions[0].via_parti).toBe(false)
  })
})

describe('schémas élémentaires', () => {
  it('id en snake_case minuscule', () => {
    expect(Theme.safeParse({ id: 'Thème-1', titre: 'T', description: 'D', icone: 'x', ordre: 1 }).success).toBe(false)
  })
  it('date au format AAAA-MM-JJ', () => {
    expect(Source.safeParse({ ...source('s'), date_consultation: '01/12/2026' }).success).toBe(false)
  })
  it('source : URL obligatoire et valide', () => {
    expect(Source.safeParse({ ...source('s'), url: 'pas une url' }).success).toBe(false)
    const { url: _url, ...sansUrl } = source('s')
    expect(Source.safeParse(sansUrl).success).toBe(false)
  })
  it('source : organisme et date de consultation obligatoires', () => {
    expect(Source.safeParse({ ...source('s'), organisme: '' }).success).toBe(false)
    const { date_consultation: _d, ...sansDate } = source('s')
    expect(Source.safeParse(sansDate).success).toBe(false)
  })
  it('source : type dans la liste fermée', () => {
    expect(Source.safeParse({ ...source('s'), type: 'blog' }).success).toBe(false)
  })
  it('factice ne peut valoir que true', () => {
    expect(Source.safeParse({ ...source('s'), factice: false }).success).toBe(false)
    expect(Source.safeParse({ ...source('s'), factice: true }).success).toBe(true)
  })
  it('candidat : type candidat | parti et statut de déclaration connu', () => {
    const c = { id: 'c', type: 'candidat', nom: 'C', statut_declaration: 'declare', date_maj: '2026-12-01' }
    expect(Candidat.safeParse(c).success).toBe(true)
    expect(Candidat.safeParse({ ...c, type: 'personne' }).success).toBe(false)
    expect(Candidat.safeParse({ ...c, statut_declaration: 'peut-etre' }).success).toBe(false)
  })
  it('comparaison UE : code pays ISO alpha-2 ou UE27', () => {
    expect(ComparaisonUE.safeParse({ pays: 'UE27', valeur: 1, periode: '2024', source_id: 's' }).success).toBe(true)
    expect(ComparaisonUE.safeParse({ pays: 'Allemagne', valeur: 1, periode: '2024', source_id: 's' }).success).toBe(false)
  })
})

describe('indicateurs', () => {
  const base = () => structuredClone(ind1(baseRaw()))
  it('source obligatoire (source manquante → erreur)', () => {
    expect(Indicateur.safeParse({ ...base(), source_ids: [] }).success).toBe(false)
    expectErreur((r) => { ind1(r).source_ids = [] }, 'au moins une source')
  })
  it('série non vide', () => {
    expect(Indicateur.safeParse({ ...base(), serie: [] }).success).toBe(false)
  })
  it('valeur numérique', () => {
    expect(Indicateur.safeParse({ ...base(), serie: [{ periode: '2024', valeur: '1' }] }).success).toBe(false)
  })
  it('note méthodologique obligatoire', () => {
    expect(Indicateur.safeParse({ ...base(), note_methodo: '' }).success).toBe(false)
  })
  it('projection sans hypothèses → erreur', () => {
    expectErreur((r) => { ind1(r).nature = 'projection' }, 'hypothèses')
    expect(Indicateur.safeParse({ ...base(), nature: 'projection', hypotheses: '' }).success).toBe(false)
    expect(Indicateur.safeParse({ ...base(), nature: 'projection', hypotheses: 'Hypothèses' }).success).toBe(true)
  })
  it('nature limitée à fait | projection (pas « valeur »)', () => {
    expect(Indicateur.safeParse({ ...base(), nature: 'valeur' }).success).toBe(false)
  })
})

describe('arguments', () => {
  it('argument « fait » sans source → erreur', () => {
    expect(Argument.safeParse({ texte: 't', nature: 'fait', source_ids: [] }).success).toBe(false)
    expectErreur((r) => { q1(r).arguments_pour[0].source_ids = [] }, 'au moins une source')
  })
  it('argument « projection » sans source → erreur', () => {
    expect(Argument.safeParse({ texte: 't', nature: 'projection', source_ids: [] }).success).toBe(false)
  })
  it('argument « valeur » sans source : accepté', () => {
    expect(Argument.safeParse({ texte: 't', nature: 'valeur', source_ids: [] }).success).toBe(true)
  })
  it('au moins 2 arguments pour et 2 contre', () => {
    expectErreur((r) => { q1(r).arguments_pour.pop() }, 'au moins 2 arguments « pour »')
    expectErreur((r) => { q1(r).arguments_contre.pop() }, 'au moins 2 arguments « contre »')
  })
})

describe('positions', () => {
  const ok = () => positionVerifiee('c')
  it('position vérifiée sans source → erreur', () => {
    expect(Position.safeParse({ ...ok(), source_ids: [] }).success).toBe(false)
    expectErreur((r) => { q1(r).positions[0].source_ids = [] }, 'source primaire')
  })
  it('position vérifiée sans date → erreur', () => {
    const { date: _d, ...p } = ok()
    expect(Position.safeParse(p).success).toBe(false)
    expectErreur((r) => { delete q1(r).positions[0].date }, 'datée')
  })
  it('position vérifiée sans origine → erreur', () => {
    const { origine: _o, ...p } = ok()
    expect(Position.safeParse(p).success).toBe(false)
    expectErreur((r) => { delete q1(r).positions[0].origine }, 'origine')
  })
  it('position vérifiée sans proposition anonymisée → erreur', () => {
    expectErreur((r) => { delete q1(r).positions[0].proposition_anonymisee }, 'proposition anonymisée')
  })
  it('position vérifiée avec valeur null → erreur', () => {
    expectErreur((r) => { q1(r).positions[0].valeur = null }, 'doit avoir une valeur')
  })
  it('valeur hors de l’échelle -2…+2 → erreur', () => {
    expect(Position.safeParse({ ...ok(), valeur: 3 }).success).toBe(false)
    expect(Position.safeParse({ ...ok(), valeur: 0.5 }).success).toBe(false)
  })
  it('citation de plus de 15 mots → erreur', () => {
    const seize = Array.from({ length: 16 }, (_, k) => `mot${k}`).join(' ')
    const quinze = Array.from({ length: 15 }, (_, k) => `mot${k}`).join(' ')
    expect(Position.safeParse({ ...ok(), citation_courte: quinze }).success).toBe(true)
    expect(Position.safeParse({ ...ok(), citation_courte: seize }).success).toBe(false)
    expectErreur((r) => { q1(r).positions[0].citation_courte = seize }, '15 mots')
  })
  it('non_positionne avec une valeur → erreur', () => {
    expectErreur((r) => { q1(r).positions[0] = { candidat_id: 'cand_a', valeur: 1, source_ids: [], statut: 'non_positionne' } }, 'non_positionne implique valeur = null')
  })
  it('non_positionne sans valeur ni source : accepté', () => {
    expect(Position.safeParse({ candidat_id: 'c', valeur: null, source_ids: [], statut: 'non_positionne' }).success).toBe(true)
  })
  it('a_verifier sans source ni date : accepté par le schéma (mais signalé)', () => {
    expect(Position.safeParse({ candidat_id: 'c', valeur: 1, source_ids: [], statut: 'a_verifier' }).success).toBe(true)
  })
  it('statut inconnu → erreur', () => {
    expect(Position.safeParse({ ...ok(), statut: 'probable' }).success).toBe(false)
  })
})

describe('coût estimé', () => {
  it('coût estimé non sourcé → erreur', () => {
    expect(CoutEstime.safeParse({ min: 1, max: 2, unite: 'Md€/an', source_ids: [] }).success).toBe(false)
    expectErreur((r) => { q1(r).cout_estime.source_ids = [] }, 'coût estimé doit être sourcé')
  })
  it('min > max → erreur', () => {
    expect(CoutEstime.safeParse({ min: 3, max: 2, unite: 'Md€/an', source_ids: ['s'] }).success).toBe(false)
  })
  it('cout_estime null : accepté ; absent : refusé (champ explicite)', () => {
    expect(erreurs((r) => { q1(r).cout_estime = null })).toEqual([])
    expect(Question.safeParse({ ...q1(baseRaw()), cout_estime: undefined }).success).toBe(false)
  })
})

describe('validateBundle : références croisées', () => {
  it('ids en double → erreur (thèmes, candidats, sources, indicateurs, questions)', () => {
    expectErreur((r) => { r.themes.push({ ...r.themes[0] }) }, 'themes.json : id en double : th')
    expectErreur((r) => { r.candidats.push({ ...r.candidats[0] }) }, 'candidats.json : id en double : parti_p')
    expectErreur((r) => { srcs(r).push(source('s1')) }, 'sources/* : id en double : s1 (sources/test.json)')
    expectErreur((r) => { r.indicateurs['indicateurs/copie.json'] = { ...ind1(r), id: 'ind1' } }, 'id en double : ind1')
    expectErreur((r) => { r.questions['questions/copie.json'] = { ...q1(r) } }, 'id en double : q1')
  })
  it('registre des sources réparti en plusieurs fichiers : fusionné, ids uniques tous fichiers confondus', () => {
    const deux = (r: Raw) => {
      r.sources = { 'sources/a.json': [source('s1')], 'sources/b.json': [source('s2', 'programme')] }
    }
    expect(erreurs(deux)).toEqual([])
    expect(analyser(deux).bundle.sources.map((s) => s.id)).toEqual(['s1', 's2'])
    const doublon = (r: Raw) => {
      r.sources = { 'sources.json': [source('s1')], 'sources/b.json': [source('s2', 'programme'), source('s1')] }
    }
    expect(erreurs(doublon)).toEqual(['sources/* : id en double : s1 (sources.json, sources/b.json)'])
  })
  it('fichier de sources invalide → erreur nommant le fichier, les autres restent chargés', () => {
    const r = analyser((x) => { (x.sources as Record<string, unknown>)['sources/casse.json'] = { pas: 'un tableau' } })
    expect(r.issues.some((i) => i.niveau === 'erreur' && i.fichier === 'sources/casse.json')).toBe(true)
    expect(r.bundle.sources.map((s) => s.id)).toEqual(['s1', 's2'])
  })
  it('aucun fichier de sources : registre vide', () => {
    expect(analyser((x) => { x.sources = {} }).bundle.sources).toEqual([])
  })
  it('nom de fichier différent de l’id → erreur', () => {
    expectErreur((r) => { r.questions['questions/autre.json'] = { ...q1(r), id: 'q2' } }, 'le nom du fichier doit être l\'id')
  })
  it('source inconnue citée par un indicateur → erreur', () => {
    expectErreur((r) => { ind1(r).source_ids = ['inconnue'] }, 'indicateur : source inconnue « inconnue »')
  })
  it('source inconnue citée par une comparaison UE → erreur', () => {
    expectErreur((r) => { ind1(r).comparaisons_ue[0].source_id = 'inconnue' }, 'comparaison DE : source inconnue')
  })
  it('source inconnue citée par un argument → erreur', () => {
    expectErreur((r) => { q1(r).arguments_contre[0].source_ids = ['inconnue'] }, 'argument contre #1 : source inconnue')
  })
  it('source inconnue citée par une position → erreur', () => {
    expectErreur((r) => { q1(r).positions[0].source_ids = ['inconnue'] }, 'position cand_a : source inconnue')
  })
  it('source inconnue citée par le consensus ou le coût → erreur', () => {
    expectErreur((r) => { q1(r).consensus_source_ids = ['inconnue'] }, 'consensus : source inconnue')
    expectErreur((r) => { q1(r).cout_estime.source_ids = ['inconnue'] }, 'coût estimé : source inconnue')
  })
  it('source inconnue citée pour le statut d’un candidat → erreur', () => {
    expectErreur((r) => { r.candidats[1].statut_source_ids = ['inconnue'] }, 'statut de déclaration : source inconnue')
  })
  it('statut de déclaration d’un candidat non sourcé → erreur (sauf factice)', () => {
    expectErreur((r) => { r.candidats[1].statut_source_ids = [] }, 'statut de déclaration d’un candidat doit être sourcé')
    expect(erreurs((r) => { r.candidats[1].statut_source_ids = []; (r.candidats[1] as Record<string, unknown>).factice = true })).toEqual([])
  })
  it('parti inconnu, ou parti_id pointant vers un candidat → erreur', () => {
    expectErreur((r) => { r.candidats[1].parti_id = 'inconnu' }, 'parti inconnu « inconnu »')
    expectErreur((r) => {
      r.candidats.push({ id: 'cand_b', type: 'candidat', nom: 'B', parti_id: 'cand_a', statut_declaration: 'declare', statut_source_ids: ['s2'], date_maj: '2026-12-01' })
    }, '« cand_a » n\'est pas un parti')
  })
  it('thème inconnu → erreur', () => {
    expectErreur((r) => { q1(r).theme_id = 'inconnu' }, 'thème inconnu')
  })
  it('référence d’indicateur inconnue → erreur', () => {
    expectErreur((r) => { q1(r).indicateurs = ['ind1', 'inconnu'] }, 'indicateur inconnu « inconnu »')
  })
  it('estimation sur un indicateur inexistant → erreur', () => {
    expectErreur((r) => { q1(r).question_estimation.indicateur_id = 'inconnu' }, 'estimation : indicateur inconnu')
  })
  it('estimation sur un indicateur absent de la liste de la question → erreur', () => {
    expectErreur((r) => {
      r.indicateurs['indicateurs/ind2.json'] = { ...ind1(r), id: 'ind2' }
      q1(r).question_estimation.indicateur_id = 'ind2'
    }, 'doit figurer dans la liste des indicateurs')
  })
  it('estimation sur une période absente de la série → erreur', () => {
    expectErreur((r) => { q1(r).question_estimation.periode = '1999' }, 'période « 1999 » absente')
  })
  it('consensus fort/partiel/divisé non sourcé → erreur ; non_applicable : accepté', () => {
    for (const c of ['fort', 'partiel', 'divise'])
      expectErreur((r) => { q1(r).consensus_experts = c; q1(r).consensus_source_ids = [] }, 'consensus d’experts')
    expect(erreurs((r) => { q1(r).consensus_experts = 'non_applicable'; q1(r).consensus_source_ids = [] })).toEqual([])
  })
  it('arbitrage_avec vers elle-même → erreur', () => {
    expectErreur((r) => { q1(r).arbitrage_avec = ['q1'] }, 'ne peut pas se référencer lui-même')
  })
  it('position d’un candidat inconnu → erreur', () => {
    expectErreur((r) => { q1(r).positions[0].candidat_id = 'inconnu' }, 'candidat inconnu « inconnu »')
  })
  it('deux positions pour le même candidat → erreur', () => {
    expectErreur((r) => { q1(r).positions.push(positionVerifiee('cand_a', 2)) }, 'position en double pour « cand_a »')
  })
})

describe('validateBundle : sources primaires et chiffres', () => {
  it('position vérifiée citant seulement la presse ou une étude → erreur', () => {
    for (const type of ['presse', 'etude', 'statistique_officielle', 'texte_juridique']) {
      expectErreur((r) => {
        srcs(r).push(source('s3', type))
        q1(r).positions[0].source_ids = ['s3']
      }, 'position cand_a : une position vérifiée doit citer une source primaire')
    }
  })
  it('presse en complément d’une source primaire : accepté', () => {
    expect(erreurs((r) => {
      srcs(r).push(source('s3', 'presse'))
      q1(r).positions[0].source_ids = ['s2', 's3']
    })).toEqual([])
  })
  it('origine incohérente avec le type de source → erreur', () => {
    expectErreur((r) => { q1(r).positions[0].origine = 'vote' }, 'origine « vote » sans source de type « vote_parlementaire »')
    expectErreur((r) => { q1(r).positions[0].origine = 'declaration' }, 'origine « declaration » sans source de type « declaration »')
    expect(erreurs((r) => {
      srcs(r).push(source('s3', 'vote_parlementaire'))
      q1(r).positions[0].origine = 'vote'
      q1(r).positions[0].source_ids = ['s3']
    })).toEqual([])
  })
  it('chiffre reposant sur la seule presse (indicateur, comparaison UE, coût estimé) → erreur', () => {
    const presse = (r: Raw) => { srcs(r).push(source('s3', 'presse')) }
    expectErreur((r) => { presse(r); ind1(r).source_ids = ['s3'] }, 'un chiffre ne peut pas reposer sur la seule presse')
    expectErreur((r) => { presse(r); ind1(r).comparaisons_ue[0].source_id = 's3' }, 'comparaison DE : un chiffre ne peut pas reposer sur la seule presse')
    expectErreur((r) => { presse(r); q1(r).cout_estime.source_ids = ['s3'] }, 'coût estimé : un chiffre ne peut pas reposer sur la seule presse')
  })
})

describe('validateBundle : promesse et vote, effort égal, rôles', () => {
  const vote = (candidat_id: string, valeur: number) => ({ ...positionVerifiee(candidat_id, valeur), origine: 'vote', source_ids: ['s3'] })
  const avecVote = (r: Raw) => { srcs(r).push(source('s3', 'vote_parlementaire')) }
  it('une promesse ET un vote réel pour le même candidat : accepté', () => {
    expect(erreurs((r) => { avecVote(r); q1(r).positions.push(vote('parti_p', 2)) })).toEqual([])
  })
  it('deux votes pour le même candidat → erreur', () => {
    expectErreur((r) => { avecVote(r); q1(r).positions.push(vote('parti_p', 2), vote('parti_p', 1)) }, 'position en double pour « parti_p »')
  })
  it('candidat ou parti du registre sans entrée sur une question → erreur', () => {
    expectErreur((r) => { q1(r).positions.pop() }, 'aucune position pour « parti_p »')
    expect(erreurs((r) => { q1(r).positions[1] = { candidat_id: 'parti_p', valeur: null, source_ids: [], statut: 'non_positionne' } })).toEqual([])
  })
  it('rôle d’indicateur porté deux fois → erreur', () => {
    expectErreur((r) => {
      ind1(r).role = 'reference_budget_etat'
      r.indicateurs['indicateurs/ind2.json'] = { ...ind1(r), id: 'ind2' }
    }, 'rôle « reference_budget_etat » porté par plusieurs indicateurs')
    expect(erreurs((r) => { ind1(r).role = 'reference_budget_etat' })).toEqual([])
  })
})

describe('validateBundle : anonymat des propositions (phase à l’aveugle)', () => {
  const viaParti = (r: Raw, modif: Record<string, unknown> = {}) => {
    q1(r).positions[1] = positionVerifiee('parti_p', 1)
    q1(r).positions[0] = { ...positionVerifiee('cand_a', 1), via_parti: true, ...modif }
  }
  it('position reprise du parti, identique à celle du parti : acceptée', () => {
    expect(erreurs((r) => viaParti(r))).toEqual([])
  })
  it('via_parti avec un texte différent de celui du parti → erreur', () => {
    expectErreur((r) => viaParti(r, { proposition_anonymisee: 'Proposition test (position du parti)' }), 'la proposition anonymisée doit être identique à celle du parti')
  })
  it('via_parti avec une valeur différente, ou sans position du parti → erreur', () => {
    expectErreur((r) => viaParti(r, { valeur: 2 }), 'valeur ou statut différent de la position du parti')
    expectErreur((r) => {
      viaParti(r)
      q1(r).positions[1] = { candidat_id: 'parti_p', valeur: null, source_ids: [], statut: 'non_positionne', origine: 'vote' }
    }, 'n\'a pas de position correspondante')
  })
  it('via_parti pour un candidat sans parti, ou pour un parti → erreur', () => {
    expectErreur((r) => { delete r.candidats[1].parti_id; viaParti(r) }, 'via_parti sans parti de rattachement')
    expectErreur((r) => { q1(r).positions[1] = { ...positionVerifiee('parti_p', -1), via_parti: true } }, 'via_parti sans parti de rattachement')
  })
  it('proposition contenant le nom, l’id ou le groupe d’un candidat ou d’un parti → erreur', () => {
    expectErreur((r) => { q1(r).positions[0].proposition_anonymisee = 'Comme le dit le PARTI P, il faut agir.' }, 'la proposition anonymisée contient « Parti P »')
    expectErreur((r) => {
      (r.candidats[0] as Record<string, unknown>).groupe_an = 'Groupe Test'
      q1(r).positions[0].proposition_anonymisee = 'Position du groupe test.'
    }, 'contient « Groupe Test »')
    // mot entier seulement : le nom « A » ne correspond pas au « a » de « agir »
    expect(erreurs((r) => { q1(r).positions[0].proposition_anonymisee = 'Il faut agir avant la fin de la décennie.' })).toEqual([])
    expectErreur((r) => { q1(r).positions[0].proposition_anonymisee = 'Ce que propose A.' }, 'contient « A »')
  })
  it('proposition mentionnant « parti » : avertissement', () => {
    expect(avertissements((r) => { q1(r).positions[0].proposition_anonymisee = 'Reprendre la position du parti.' }))
      .toEqual([expect.stringContaining('mentionne un parti')])
    expect(avertissements((r) => { q1(r).positions[0].proposition_anonymisee = 'Un accord partiel, à partir de 2027.' })).toEqual([])
  })
})

describe('validateBundle : avertissements (ne bloquent pas le build)', () => {
  it('arbitrage_avec vers une question pas encore rédigée', () => {
    expect(avertissements((r) => { q1(r).arbitrage_avec = ['future'] })).toEqual([expect.stringContaining('« future » pas encore rédigée')])
    expect(erreurs((r) => { q1(r).arbitrage_avec = ['future'] })).toEqual([])
  })
  it('position a_verifier', () => {
    expect(avertissements((r) => { q1(r).positions[0].statut = 'a_verifier' })).toEqual([expect.stringContaining('position cand_a à vérifier')])
  })
  it('déséquilibre de longueur des arguments (> 1,5×)', () => {
    expect(avertissements((r) => { q1(r).arguments_pour[0].texte = 'x'.repeat(200) })).toEqual([expect.stringContaining('déséquilibre de longueur')])
  })
  it('nombre d’arguments déséquilibré', () => {
    const w = avertissements((r) => { q1(r).arguments_pour.push(argu('valeur', 'a'), argu('valeur', 'b')) })
    expect(w).toContainEqual(expect.stringContaining('nombre d\'arguments déséquilibré (4 pour / 2 contre)'))
  })
  it('source non utilisée', () => {
    expect(avertissements((r) => { srcs(r).push(source('orpheline')) })).toEqual(['sources/* : source non utilisée : orpheline'])
  })
})

describe('mode strict', () => {
  it('le mode strict refuse tout contenu factice', () => {
    const marquer = (r: Raw) => { srcs(r)[0].factice = true }
    expect(erreurs(marquer)).toEqual([])
    expectErreur(marquer, 'contenu FACTICE interdit en mode strict : s1', { strict: true })
  })
  it('le mode strict refuse aussi une position FACTICE dans une question non factice', () => {
    const marquer = (r: Raw) => { q1(r).positions[0].factice = true }
    expect(erreurs(marquer)).toEqual([])
    expectErreur(marquer, 'position FACTICE interdite en mode strict : cand_a', { strict: true })
  })
  it('le mode strict accepte un contenu sans factice', () => {
    expect(erreurs(undefined, { strict: true })).toEqual([])
  })
})

describe('validateBundle appelé directement', () => {
  it('fonctionne sur un ensemble vide', () => {
    const vide: ContentBundle = { themes: [], candidats: [], sources: [], indicateurs: [], questions: [] }
    expect(validateBundle(vide)).toEqual([])
  })
})
