/**
 * Révélation finale (cahier des charges §4.1-4 et §5) : classement, score ET couverture côte à côte,
 * détail par thème et par question, curseurs de poids, test de bascule.
 *
 * Neutralité : même gabarit et même couleur pour tous ; noms jamais affichés avant que le joueur
 * lève lui-même l'anonymat ; égalités départagées par un ordre aléatoire (jamais alphabétique).
 */
import { useEffect, useId, useMemo, useState } from 'react'
import SourcesDepliables from '../components/SourcesDepliables'
import { candidatParId, content, questionParId, themeParId } from '../content/load'
import { groupePosition, type Candidat, type Position, type Question } from '../content/schemas'
import { computeScores, SEUIL_ACCORD } from '../engine/score'
import { computeBascules } from '../engine/sensibilite'
import type { Bascule, DetailQuestion, PoidsThemes, Reponse, ResultatCandidat } from '../engine/types'
import { positionRetenueDetail, STATUTS_PAR_DEFAUT } from '../engine/util'
import { href } from '../router'
import { store, useEtat } from '../state/store'
import { phraseBascule } from '../util/bascule'
import { libellePosition } from '../util/libelles'
import './resultats.css'

/** Seuil d'accord retenu pour « tu es d'accord avec X » : écart de 0 ou 1 cran (même règle que le moteur). */
const ACCORD_MIN = SEUIL_ACCORD
/** En dessous de cette couverture, le score est signalé comme peu comparable (cahier des charges §5). */
const COUVERTURE_MIN = 0.5
const EPS = 1e-9

const pct = (x: number) => Math.round(x * 100)

function nomParti(c: Candidat): string | null {
  if (c.type === 'parti') return c.groupe_an ? `Groupe à l’Assemblée : ${c.groupe_an}` : null
  if (!c.parti_id) return 'Sans parti de rattachement indiqué'
  return candidatParId.get(c.parti_id)?.nom ?? null
}

function dateFr(iso: string): string {
  const d = new Date(`${iso}T00:00:00`)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('fr-FR', { dateStyle: 'long' })
}

/** Position qui entre dans le score (même règle que le moteur : promesse, sinon vote réel). */
function positionRetenueDe(q: Question | undefined, candidat_id: string): Position | undefined {
  return (q && positionRetenueDetail(q, candidat_id, STATUTS_PAR_DEFAUT)) ?? undefined
}

/** Position à décrire quand aucune n'est retenue : promesse d'abord (à vérifier, non positionné…). */
function positionNonRetenueDe(q: Question | undefined, candidat_id: string): Position | undefined {
  const xs = q?.positions.filter((p) => p.candidat_id === candidat_id) ?? []
  return xs.find((p) => groupePosition(p) === 'promesse') ?? xs[0]
}

function libelleOrigine(p: Position | undefined): string {
  switch (p?.origine) {
    case 'vote': return 'Vote au Parlement'
    case 'programme': return 'Promesse (programme)'
    case 'declaration': return 'Promesse (déclaration publique)'
    default: return 'Origine non précisée'
  }
}

/** Une question « fait consensus » si toutes les positions vérifiées connues sont identiques. */
function estConsensuelle(q: Question): boolean {
  const vals = q.positions.filter((p) => p.statut === 'verifie' && p.valeur !== null).map((p) => p.valeur)
  return vals.length >= 2 && vals.every((v) => v === vals[0])
}

interface Ligne {
  r: ResultatCandidat
  c: Candidat
  rang: number
  exAequo: boolean
}

/**
 * Même règle que `classer` du moteur (score décroissant, null en dernier, puis couverture décroissante),
 * sauf le dernier départage : ordre aléatoire plutôt qu'identifiant, pour ne favoriser personne à l'affichage.
 */
function classerLignes(resultats: ResultatCandidat[], alea: Map<string, number>): Ligne[] {
  const avecCandidat = resultats
    .map((r) => ({ r, c: candidatParId.get(r.candidat_id) }))
    .filter((x): x is { r: ResultatCandidat; c: Candidat } => x.c !== undefined)
  avecCandidat.sort((a, b) => {
    const sa = a.r.score, sb = b.r.score
    if (sa === null && sb !== null) return 1
    if (sb === null && sa !== null) return -1
    if (sa !== null && sb !== null && Math.abs(sa - sb) > EPS) return sb - sa
    if (Math.abs(a.r.couverture - b.r.couverture) > EPS) return b.r.couverture - a.r.couverture
    return (alea.get(a.r.candidat_id) ?? 0) - (alea.get(b.r.candidat_id) ?? 0)
  })
  const memeScore = (x: number | null, y: number | null) =>
    x === null ? y === null : y !== null && Math.abs(x - y) <= EPS
  let rang = 0
  return avecCandidat.map((x, i, arr) => {
    if (i === 0 || !memeScore(arr[i - 1].r.score, x.r.score)) rang = i + 1
    const exAequo =
      (i > 0 && memeScore(arr[i - 1].r.score, x.r.score)) ||
      (i < arr.length - 1 && memeScore(arr[i + 1].r.score, x.r.score))
    return { ...x, rang, exAequo: exAequo && x.r.score !== null }
  })
}

export default function Resultats() {
  const etat = useEtat()
  // Ordre aléatoire tiré une fois par affichage : sert uniquement à départager les égalités.
  const [alea] = useState(() => new Map(content.candidats.map((c) => [c.id, Math.random()])))

  // Seules les réponses à des questions du contenu actuel comptent (une question peut avoir été retirée
  // depuis : le moteur l'ignore, l'écran doit donc l'ignorer aussi et le dire).
  const reponses: Reponse[] = useMemo(
    () => Object.values(etat.reponses).filter((r) => questionParId.has(r.question_id)),
    [etat.reponses],
  )
  const nbRetirees = Object.keys(etat.reponses).length - reponses.length
  const nbAvecAvis = reponses.filter((r) => r.position !== null).length
  const nbJeNeSaisPas = reponses.length - nbAvecAvis
  const noteRetirees = nbRetirees > 0 && (
    <p className="aide">
      {nbRetirees} de tes réponses portent sur des questions retirées du contenu depuis : elles ne comptent plus.
    </p>
  )

  if (nbAvecAvis === 0) {
    return (
      <section className="resultats" aria-labelledby="titre-resultats">
        <h1 id="titre-resultats">Résultats</h1>
        <p className="vide" role="status">
          Tu n’as encore donné ton avis sur aucune question
          {nbJeNeSaisPas > 0 ? ' (les réponses « je ne sais pas » ne comptent pas dans le score)' : ''}. Le
          classement apparaîtra quand tu auras répondu à au moins une question.
        </p>
        {noteRetirees}
        <p>
          <a className="bouton" href={href({ nom: 'carte' })}>Aller aux quêtes</a>
        </p>
      </section>
    )
  }

  if (!etat.revele) {
    return (
      <section className="resultats" aria-labelledby="titre-resultats">
        <h1 id="titre-resultats">Prêt à lever l’anonymat ?</h1>
        <p>
          Tu as donné ton avis sur <strong>{nbAvecAvis}</strong> question{nbAvecAvis > 1 ? 's' : ''}
          {nbJeNeSaisPas > 0 && (
            <> (et répondu « je ne sais pas » à {nbJeNeSaisPas}, exclue{nbJeNeSaisPas > 1 ? 's' : ''} du score)</>
          )}
          .
        </p>
        {noteRetirees}
        <p>
          Jusqu’ici, aucune position de candidat ni de parti ne t’a été montrée. En continuant, tu découvres qui
          défend quoi, et à quel point tu es d’accord avec chacun.
        </p>
        <p>Tu pourras toujours répondre à d’autres questions ensuite : le classement se mettra à jour.</p>
        <div className="actions">
          <button type="button" className="bouton principal" onClick={() => store.setRevele(true)}>
            Lever l’anonymat
          </button>
          <a className="bouton" href={href({ nom: 'carte' })}>Continuer les quêtes</a>
        </div>
      </section>
    )
  }

  return <Revelation reponses={reponses} poids={etat.poids} alea={alea} nbAvecAvis={nbAvecAvis} />
}

const GROUPES = [
  { type: 'candidat', titre: 'Candidats et candidates' },
  { type: 'parti', titre: 'Partis' },
] as const

function Revelation({
  reponses, poids, alea, nbAvecAvis,
}: { reponses: Reponse[]; poids: PoidsThemes; alea: Map<string, number>; nbAvecAvis: number }) {
  // Candidats et partis sont classés SÉPARÉMENT : un même camp représenté par un candidat qui reprend
  // les positions de son parti ET par ce parti occuperait sinon deux lignes d'une même liste.
  const groupes = useMemo(
    () => GROUPES
      .map((g) => ({ ...g, ids: content.candidats.filter((c) => c.type === g.type).map((c) => c.id) }))
      .filter((g) => g.ids.length > 0),
    [],
  )
  const resultats = useMemo(
    () => computeScores(content.questions, reponses, poids, content.candidats.map((c) => c.id)),
    [reponses, poids],
  )
  const parGroupe = useMemo(
    () => groupes.map((g) => {
      const ids = new Set(g.ids)
      const lignes = classerLignes(resultats.filter((r) => ids.has(r.candidat_id)), alea)
      const bascules = computeBascules(content.questions, reponses, poids, g.ids)
      return { ...g, lignes, bascules }
    }),
    [groupes, resultats, alea, reponses, poids],
  )
  const themes = useMemo(() => [...content.themes].sort((a, b) => a.ordre - b.ordre), [])
  const themesRepondus = useMemo(() => {
    const s = new Set<string>()
    for (const r of reponses) {
      const q = questionParId.get(r.question_id)
      if (q && r.position !== null) s.add(q.theme_id)
    }
    return s
  }, [reponses])

  const nomDe = (id: string) => candidatParId.get(id)?.nom ?? id
  const titreTheme = (id: string) => themeParId.get(id)?.titre ?? id

  // Annonce (lecteurs d'écran) de la tête de chaque classement, différée pour ne pas couvrir
  // la valeur du curseur pendant qu'on le fait glisser.
  const annonceTete = parGroupe
    .map((g) => {
      const t = g.lignes[0]
      if (!t || t.r.score === null) return `${g.titre} : aucun score calculable.`
      return `${g.titre} : en tête, ${t.c.nom}${t.exAequo ? ' (ex æquo)' : ''}.`
    })
    .join(' ')
  const annonce = useDiffere(annonceTete, 600)

  return (
    <section className="resultats" aria-labelledby="titre-resultats">
      <h1 id="titre-resultats">Avec qui es-tu d’accord ?</h1>
      <p className="rappel">
        Cette app ne te dit pas pour qui voter : elle montre tes accords et désaccords sur les questions auxquelles tu
        as répondu ({nbAvecAvis}). <a href={href({ nom: 'limites' })}>Ce qu’elle ne mesure pas</a>.
      </p>
      <p className="sr-only" role="status">{annonce}</p>

      <h2>Classement</h2>
      <p className="aide">
        Score = degré d’accord moyen pondéré. Couverture = part de tes questions sur lesquelles une position vérifiée
        est connue. Les deux vont ensemble : un score sur peu de questions est peu comparable.
      </p>
      <p className="aide">
        Les candidats et les partis sont classés séparément : un candidat sans programme propre peut reprendre les
        positions de son parti, et le même camp apparaîtrait sinon deux fois dans une même liste.
      </p>
      {parGroupe.map((g) => (
        <section key={g.type} className="groupe-classement" aria-labelledby={`titre-groupe-${g.type}`}>
          <h3 id={`titre-groupe-${g.type}`}>{g.titre}</h3>
          <ol className="classement">
            {g.lignes.map((l) => (
              <FicheResultat key={l.r.candidat_id} ligne={l} titreTheme={titreTheme} />
            ))}
          </ol>
        </section>
      ))}

      <section className="poids" aria-labelledby="titre-poids">
        <h2 id="titre-poids">Ce qui compte pour toi</h2>
        <p className="aide">
          Fais varier le poids de chaque thème : le classement se recalcule en direct. 100 % = poids normal, 0 % =
          thème ignoré.
        </p>
        <ul className="curseurs">
          {themes.map((t) => (
            <Curseur
              key={t.id}
              themeId={t.id}
              titre={t.titre}
              valeur={poids[t.id] ?? 1}
              sansReponse={!themesRepondus.has(t.id)}
            />
          ))}
        </ul>
        <button type="button" className="bouton" onClick={() => store.poidsAEgalite()}>
          Remettre les poids à égalité
        </button>
      </section>

      <section className="bascule" aria-labelledby="titre-bascule">
        <h2 id="titre-bascule">Test de bascule</h2>
        <p className="aide">
          Pour chaque thème, à partir de quel poids le premier du classement change-t-il (les autres thèmes restant
          tels quels) ?
        </p>
        {parGroupe.map((g) => (
          <TestBascule
            key={g.type}
            titre={g.titre}
            lignes={g.lignes}
            bascules={g.bascules.filter((b) => themesRepondus.has(b.theme_id))}
            nomDe={nomDe}
            titreTheme={titreTheme}
          />
        ))}
      </section>

      <section className="calcul" aria-labelledby="titre-calcul">
        <h2 id="titre-calcul">Comment ce score est calculé</h2>
        <ul>
          <li>
            Pour chaque question, l’accord vaut 1 si ta position et celle du candidat ou du parti sont identiques, et
            baisse d’un quart par cran d’écart sur l’échelle de « fortement contre » à « fortement pour ».
          </li>
          <li>Chaque question pèse selon l’importance que tu lui as donnée, multipliée par le poids de son thème.</li>
          <li>Le score est la moyenne pondérée des accords, sur les seules questions où une position vérifiée est connue.</li>
          <li>
            Si une promesse (programme, déclaration) et un vote réel sont connus pour la même question, c’est la
            promesse qui compte ; le vote est affiché à part comme position passée.
          </li>
          <li>Les réponses « je ne sais pas » et les positions non vérifiées ne comptent pas.</li>
        </ul>
        <p>
          <a href={href({ nom: 'methode' })}>Toute la méthode</a> · <a href={href({ nom: 'limites' })}>Les limites</a>
        </p>
      </section>

      <div className="actions">
        <button type="button" className="bouton" onClick={() => store.setRevele(false)}>
          Remettre l’anonymat
        </button>
        <a className="bouton" href={href({ nom: 'journal' })}>Voir mon journal de bord</a>
      </div>
    </section>
  )
}

/** Valeur recopiée après `delai` ms sans changement (annonces aux lecteurs d'écran). */
function useDiffere<T>(valeur: T, delai: number): T {
  const [v, setV] = useState(valeur)
  useEffect(() => {
    const t = setTimeout(() => setV(valeur), delai)
    return () => clearTimeout(t)
  }, [valeur, delai])
  return v
}

function TestBascule({
  titre, lignes, bascules, nomDe, titreTheme,
}: {
  titre: string
  lignes: Ligne[]
  bascules: Bascule[]
  nomDe: (id: string) => string
  titreTheme: (id: string) => string
}) {
  // Aucun score calculable (ex. tous les thèmes répondus à 0 %) : il n'y a pas de « premier » à faire basculer ;
  // le départage technique n'en désigne pas un.
  const aucunScore = lignes.length === 0 || lignes[0].r.score === null
  // En cas d'égalité en tête, le moteur départage par couverture puis par identifiant pour calculer la bascule,
  // alors que l'affichage départage au hasard : on le dit, pour que le « premier » de la phrase ne passe pas pour un vainqueur.
  const egaliteEnTete = lignes.length > 1 && lignes[0].exAequo
  return (
    <div className="bascule-groupe">
      <h3>{titre}</h3>
      {aucunScore ? (
        <p>Aucun score n’est calculable avec ces poids : remonte le poids d’au moins un thème auquel tu as répondu.</p>
      ) : bascules.length === 0 ? (
        <p>Aucun test de bascule disponible pour l’instant.</p>
      ) : (
        <>
          {egaliteEnTete && (
            <p className="aide">
              Plusieurs sont ex æquo en tête. Pour ce test, l’un d’eux est pris comme « premier » par une règle
              technique (couverture la plus élevée, puis ordre des identifiants internes), qui ne traduit aucune
              préférence.
            </p>
          )}
          <ul>
            {bascules.map((b) => (
              <li key={b.theme_id}>{phraseBascule(b, titreTheme(b.theme_id), nomDe)}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function Curseur({ themeId, titre, valeur, sansReponse }: { themeId: string; titre: string; valeur: number; sansReponse: boolean }) {
  const id = useId()
  const v = pct(valeur)
  return (
    <li className="curseur">
      <label htmlFor={id}>
        {titre} <span className="valeur">{v} %</span>
        {sansReponse && <span className="note"> (aucune réponse dans ce thème)</span>}
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={5}
        value={v}
        aria-valuetext={`${v} %`}
        onChange={(ev) => store.setPoids(themeId, Number(ev.target.value) / 100)}
      />
    </li>
  )
}

function Barre({ valeur, libelle }: { valeur: number; libelle: string }) {
  return (
    <span className="barre" aria-hidden="true" title={libelle}>
      <span className="barre-remplie" style={{ width: `${Math.max(0, Math.min(100, valeur * 100))}%` }} />
    </span>
  )
}

function FicheResultat({ ligne, titreTheme }: { ligne: Ligne; titreTheme: (id: string) => string }) {
  const { r, c, rang, exAequo } = ligne
  const parti = nomParti(c)
  const positionnees = r.par_question.filter((d) => d.position_candidat !== null && d.accord !== null)
  const viaParti = positionnees.some((d) => positionRetenueDe(questionParId.get(d.question_id), c.id)?.via_parti)
  const parPoids = (a: DetailQuestion, b: DetailQuestion) => b.poids - a.poids || (b.accord ?? 0) - (a.accord ?? 0)
  const accords = positionnees.filter((d) => (d.accord ?? 0) >= ACCORD_MIN).sort(parPoids)
  const desaccords = positionnees
    .filter((d) => (d.accord ?? 1) <= 1 - ACCORD_MIN)
    .sort((a, b) => b.poids - a.poids || (a.accord ?? 0) - (b.accord ?? 0))
  const intitule = (id: string) => questionParId.get(id)?.intitule ?? id

  return (
    <li className="fiche">
      <article aria-labelledby={`nom-${c.id}`}>
        <header className="fiche-entete">
          <span className="rang">{r.score === null ? '–' : `${rang}${rang === 1 ? 'er' : 'e'}`}{exAequo ? ' ex æquo' : ''}</span>
          <h4 id={`nom-${c.id}`}>{c.nom}</h4>
          <span className="etiquette">{c.type === 'parti' ? 'Parti' : 'Candidat·e'}</span>
          {c.factice && <span className="etiquette factice">FACTICE</span>}
        </header>
        {parti && <p className="parti">{parti}</p>}
        {viaParti && (
          <p className="note">Certaines positions ci-dessous sont celles du parti (pas de programme propre connu).</p>
        )}
        <p className="maj">Fiche mise à jour le {dateFr(c.date_maj)}</p>

        <div className="chiffres">
          <div className="chiffre">
            <span className="libelle">Score</span>
            <span className="valeur">{r.score === null ? 'non calculable' : `${pct(r.score)} %`}</span>
            {r.score !== null && <Barre valeur={r.score} libelle={`Score ${pct(r.score)} %`} />}
          </div>
          <div className="chiffre">
            <span className="libelle">Couverture</span>
            <span className="valeur">
              {pct(r.couverture)} % <span className="detail">({r.nb_positionne}/{r.nb_repondues} questions)</span>
            </span>
            <Barre valeur={r.couverture} libelle={`Couverture ${pct(r.couverture)} %`} />
          </div>
        </div>
        {r.couverture < COUVERTURE_MIN && (
          <p className="avertissement" role="note">
            Attention : position connue sur moins de la moitié de tes questions. Ce score est peu comparable aux autres.
          </p>
        )}

        {positionnees.length > 0 ? (
          <p className="resume">
            Tu es d’accord avec {c.nom} sur {r.nb_accord} question{r.nb_accord > 1 ? 's' : ''} sur {r.nb_positionne}
            {' '}où sa position est connue
            {accords.length > 0 ? (
              <>, notamment : {accords.slice(0, 3).map((d) => `« ${intitule(d.question_id)} »`).join(', ')}.</>
            ) : '.'}
            {desaccords.length > 0 && (
              <> Principaux désaccords : {desaccords.slice(0, 3).map((d) => `« ${intitule(d.question_id)} »`).join(', ')}.</>
            )}
          </p>
        ) : (
          <p className="resume">Aucune position vérifiée connue sur les questions auxquelles tu as répondu.</p>
        )}

        <details className="detail-fiche">
          <summary>Détail par thème et par question</summary>
          <h5>Par thème</h5>
          <ul className="par-theme">
            {r.par_theme.filter((t) => t.nb_repondues > 0).map((t) => (
              <li key={t.theme_id}>
                <strong>{titreTheme(t.theme_id)}</strong> :{' '}
                {t.score === null ? 'score non calculable' : `${pct(t.score)} %`} — d’accord sur {t.nb_accord}/
                {t.nb_positionne} (position connue sur {t.nb_positionne} de tes {t.nb_repondues} questions)
              </li>
            ))}
          </ul>
          <h5>Par question</h5>
          <ul className="par-question">
            {r.par_question.map((d) => (
              <DetailQ key={d.question_id} d={d} candidatId={c.id} />
            ))}
          </ul>
        </details>
      </article>
    </li>
  )
}

function DetailQ({ d, candidatId }: { d: DetailQuestion; candidatId: string }) {
  const q = questionParId.get(d.question_id)
  const connue = d.position_candidat !== null && d.accord !== null
  const p = connue ? positionRetenueDe(q, candidatId) : positionNonRetenueDe(q, candidatId)
  // Vote réel distinct de la promesse retenue : affiché à part comme position passée (hors score).
  const votePasse = connue && p && groupePosition(p) === 'promesse'
    ? q?.positions.find((x) => x.candidat_id === candidatId && groupePosition(x) === 'vote' && x.statut === 'verifie' && x.valeur !== null)
    : undefined
  return (
    <li className="dq">
      <p className="dq-intitule">{q?.intitule ?? d.question_id}</p>
      {q && estConsensuelle(q) && (
        <p className="note">Question consensuelle : toutes les positions vérifiées connues sont identiques.</p>
      )}
      <p>
        Toi : {libellePosition(d.position_joueur)} · {connue ? <>Sa position : {libellePosition(d.position_candidat)}</> : libelleSansPosition(p)}
        {connue && d.accord !== null && <> · accord {pct(d.accord)} %</>}
      </p>
      {connue && p && <DetailPosition p={p} />}
      {!connue && p?.statut === 'a_verifier' && p.source_ids.length > 0 && (
        <>
          <p className="note">Piste non confirmée, exclue du score :</p>
          <SourcesDepliables ids={p.source_ids} />
        </>
      )}
      {votePasse && (
        <div className="dq-vote-passe">
          <p className="note">
            Position passée (vote réel), affichée pour information : {libellePosition(votePasse.valeur)}. Elle n’entre
            pas dans le score, qui retient la promesse ci-dessus.
          </p>
          <DetailPosition p={votePasse} />
        </div>
      )}
    </li>
  )
}

/** Libellé quand aucune position n'entre dans le score : distingue « à vérifier » et « non positionné ». */
function libelleSansPosition(p: Position | undefined): string {
  if (p?.statut === 'a_verifier') return 'Position à vérifier (non confirmée par une source primaire), exclue du score'
  return 'Non positionné·e sur cette question'
}

function DetailPosition({ p }: { p: Position }) {
  return (
    <>
      <p className="dq-origine">
        <span className={`etiquette origine-${p.origine ?? 'inconnue'}`}>{libelleOrigine(p)}</span>
        {p.via_parti && <span className="etiquette">Position du parti</span>}
        {p.date && <span className="detail"> · {dateFr(p.date)}</span>}
      </p>
      {p.proposition_anonymisee && <p className="dq-proposition">{p.proposition_anonymisee}</p>}
      {p.citation_courte && <blockquote className="dq-citation">« {p.citation_courte} »</blockquote>}
      {p.source_ids.length > 0 && <SourcesDepliables ids={p.source_ids} />}
    </>
  )
}
