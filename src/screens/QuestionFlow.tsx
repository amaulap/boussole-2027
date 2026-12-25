/**
 * Parcours d'une question (cahier §4.1.3), étapes dans l'ordre, dévoilées une à une :
 *   1. mini-jeu d'estimation (si la question en a un) — la valeur n'est montrée qu'après l'estimation ;
 *   2. tableau de bord des indicateurs ;
 *   3. arguments pour / contre mélangés en ordre aléatoire + consensus d'experts + coût estimé ;
 *   4. propositions anonymisées « Proposition A, B, C… » (positions vérifiées, ordre aléatoire, AUCUN nom ;
 *      une position reprise du parti est fusionnée avec celle du parti) ;
 *   5. position (-2..+2 ou « je ne sais pas ») + importance (0..3) -> store.repondre.
 * Puis mécaniques bonus : avocat du diable, détecteur de cohérence, enveloppe budgétaire (§4.2).
 *
 * Neutralité : ordre aléatoire tiré une fois par visite (graine stable pendant la visite) ;
 * les sources des propositions ne sont PAS affichées ici (elles identifieraient l'auteur avant la révélation).
 */
import { useEffect, useId, useRef, useState, type Ref } from 'react'
import type { Question, ValeurPosition } from '../content/schemas'
import { content, questionParId, questionsDuTheme, themeParId } from '../content/load'
import { href } from '../router'
import { ficheChangee, store, useEtat, versionFiche } from '../state/store'
import CarteArgument from '../components/CarteArgument'
import ChoixImportance, { type Importance } from '../components/ChoixImportance'
import ChoixPosition from '../components/ChoixPosition'
import EnveloppeBudgetaire from '../components/EnveloppeBudgetaire'
import { IndicateurParId } from '../components/GraphIndicateur'
import Debat, { BilanDebat, type Votes } from '../components/Debat'
import Paris from '../components/Paris'
import Reperes from '../components/Reperes'
import TexteLexique from '../components/TexteLexique'
import MiniJeuEstimation from '../components/MiniJeuEstimation'
import SourcesDepliables from '../components/SourcesDepliables'
import { lettre, melanger, nouvelleGraine } from '../util/aleatoire'
import { argumentsAvocat } from '../util/avocat'
import { questionsEnTension } from '../util/coherence'
import { clePari } from '../util/paris'
import { textesPropositions } from '../util/propositions'
import { formatDate, formatNombre, formatValeur } from '../util/format'
import { LIBELLES_CONSENSUS, LIBELLES_DECLENCHEUR, LIBELLES_IMPORTANCE, libellePosition } from '../util/libelles'

type CleEtape = 'paris' | 'reperes' | 'debat' | 'estimation' | 'tableau' | 'arguments' | 'propositions' | 'reponse'

type Etape = { cle: CleEtape; titre: string; icone?: string }

const ETAPES: Etape[] = [
  { cle: 'estimation', titre: 'Estime avant de voir' },
  { cle: 'tableau', titre: 'Les chiffres' },
  { cle: 'arguments', titre: 'Les arguments' },
  { cle: 'propositions', titre: 'Les propositions en présence' },
  { cle: 'reponse', titre: 'Ta position' },
]

/** Parcours interactif (questions qui ont un champ `parcours`) : on parie, on vérifie, on débat, on se positionne. */
const ETAPES_INTERACTIF: Etape[] = [
  { cle: 'paris', titre: 'Tes paris', icone: '🎲' },
  { cle: 'reperes', titre: 'Où on en est', icone: '🔎' },
  { cle: 'debat', titre: 'Le débat', icone: '💬' },
  { cle: 'reponse', titre: 'Ton avis', icone: '🧭' },
]

export default function QuestionFlow({ id }: { id: string }) {
  const q = questionParId.get(id)
  if (!q) {
    return (
      <section className="pile">
        <h1>Question introuvable</h1>
        <p>Cette question n’existe pas (ou plus) dans le contenu de l’application.</p>
        <p><a className="bouton" href={href({ nom: 'carte' })}>Retour à la carte des quêtes</a></p>
      </section>
    )
  }
  // key : nouvelle visite => nouvel ordre aléatoire et étapes remises à zéro
  return <Parcours key={q.id} q={q} />
}

function Parcours({ q }: { q: Question }) {
  const etat = useEtat()
  const [graine] = useState(nouvelleGraine)
  const interactif = q.parcours
  const etapes: Etape[] = interactif ? ETAPES_INTERACTIF : ETAPES.filter((e) => e.cle !== 'estimation' || q.question_estimation)
  const [votes, setVotes] = useState<Votes>({})
  const reponse = etat.reponses[q.id]
  const [nbVisibles, setNbVisibles] = useState(() => {
    // Réponse donnée avant le parcours actuel : on repart des paris, sinon leurs solutions seraient déjà affichées.
    if (reponse && interactif && !etat.fiches[q.id]) return 1
    if (reponse) return etapes.length
    if (!interactif && q.question_estimation && etat.estimations[q.id]) return 2
    return 1
  })
  const titres = useRef<Array<HTMLHeadingElement | null>>([])
  const aAvance = useRef(false)
  useEffect(() => {
    if (aAvance.current) titres.current[nbVisibles - 1]?.focus()
  }, [nbVisibles])

  const theme = themeParId.get(q.theme_id)
  const duTheme = questionsDuTheme(q.theme_id)
  const vignette = theme?.chapitres?.flatMap((c) => c.questions).find((x) => x.id === q.id)
  const rang = duTheme.findIndex((x) => x.id === q.id)
  const prec = rang > 0 ? duTheme[rang - 1] : undefined
  const suiv = rang >= 0 && rang < duTheme.length - 1 ? duTheme[rang + 1] : undefined

  const derniere = etapes[nbVisibles - 1]
  const pariManquant = interactif && derniere?.cle === 'paris' && !etat.paris[clePari(q.id, interactif.paris[0].id)]
  const libelleSuite = derniere?.cle === 'estimation' && !etat.estimations[q.id] ? 'Passer sans estimer' : 'Continuer'

  return (
    <article className="parcours pile">
      <header className="parcours-entete">
        <div className="titre-question">
        <p className="titre-question-theme">
          {theme ? theme.titre : 'Thème inconnu'}
          {rang >= 0 && <> · question {rang + 1} sur {duTheme.length}</>}
          {q.factice && <span className="tag-factice">FACTICE</span>}
        </p>
        {vignette && <p className="titre-question-court"><span aria-hidden="true">{vignette.icone}</span> {vignette.court}</p>}
        <h1><TexteLexique texte={q.intitule} /></h1>
        </div>
        <p className="contexte"><TexteLexique texte={interactif?.enjeu ?? q.contexte} /></p>
        <p className="muet petit">Fiche mise à jour le {formatDate(q.date_maj)}.</p>
        {ficheChangee(etat, q) && (
          <p className="encadre" role="note">Cette page a changé depuis ta réponse. Ta réponse est gardée : tu la retrouveras à la dernière étape.</p>
        )}
        <ol className="progression-etapes" aria-label="Étapes">
          {etapes.map((e, i) => (
            <li key={e.cle} className={i < nbVisibles ? 'fait' : ''} aria-current={i === nbVisibles - 1 ? 'step' : undefined}>
              {e.icone && <span className="etape-icone" aria-hidden="true">{e.icone}</span>}{e.titre}
            </li>
          ))}
        </ol>
      </header>

      {etapes.slice(0, nbVisibles).map((e, i) => (
        <section key={e.cle} className="etape pile" data-ancre={`etape:${e.cle}`} data-prive={e.cle === 'reponse' ? true : undefined} aria-labelledby={`etape-${e.cle}`}>
          <h2 id={`etape-${e.cle}`} tabIndex={-1} ref={(el) => { titres.current[i] = el }}>
            {e.icone && <span className="etape-icone" aria-hidden="true">{e.icone}</span>}
            <span><span className="etape-numero">Étape {i + 1} sur {etapes.length}</span> {e.titre}</span>
          </h2>
          {/* Une fois les chiffres affichés, le mini-jeu n'est plus jouable : la réponse est à l'écran. */}
          {e.cle === 'estimation' && <MiniJeuEstimation question={q} verrouille={nbVisibles > i + 1} />}
          {interactif && e.cle === 'paris' && <Paris q={q} parcours={interactif} verrouille={nbVisibles > i + 1} />}
          {interactif && e.cle === 'reperes' && <Reperes q={q} parcours={interactif} graine={graine} />}
          {interactif && e.cle === 'debat' && (
            <>
              <Debat q={q} parcours={interactif} graine={graine} votes={votes} onVote={(k, v) => setVotes((x) => ({ ...x, [k]: v }))} />
              <Experts q={q} />
            </>
          )}
          {interactif && e.cle === 'reponse' && <BilanDebat parcours={interactif} votes={votes} />}
          {e.cle === 'tableau' && <TableauDeBord q={q} />}
          {e.cle === 'arguments' && <Arguments q={q} graine={graine} />}
          {e.cle === 'propositions' && <Propositions q={q} graine={graine} />}
          {e.cle === 'reponse' && <EtapeReponse q={q} graine={graine} />}
        </section>
      ))}

      {pariManquant && <p className="muet">Fais ton premier pari pour continuer.</p>}
      {nbVisibles < etapes.length && !pariManquant && (
        <p>
          <button
            type="button"
            className="bouton"
            onClick={() => {
              aAvance.current = true
              setNbVisibles((n) => Math.min(etapes.length, n + 1))
            }}
          >
            {libelleSuite}
          </button>
        </p>
      )}

      <nav className="nav-questions" aria-label="Navigation entre les questions">
        {prec ? <a className="bouton bouton-secondaire" href={href({ nom: 'question', id: prec.id })}>← Question précédente</a> : <span />}
        <a className="bouton bouton-secondaire" href={href({ nom: 'carte' })}>Carte des quêtes</a>
        {suiv ? <a className="bouton bouton-secondaire" href={href({ nom: 'question', id: suiv.id })}>Question suivante →</a> : <span />}
      </nav>
    </article>
  )
}

function TableauDeBord({ q }: { q: Question }) {
  if (q.indicateurs.length === 0) return <p className="muet">Aucun indicateur chiffré pour cette question.</p>
  return (
    <div className="grille-indicateurs">
      {q.indicateurs.map((id) => <IndicateurParId key={id} id={id} />)}
    </div>
  )
}

function Arguments({ q, graine }: { q: Question; graine: number }) {
  const melanges = melanger(
    [
      ...q.arguments_pour.map((a, i) => ({ cle: `p${i}`, camp: 'pour' as const, a })),
      ...q.arguments_contre.map((a, i) => ({ cle: `c${i}`, camp: 'contre' as const, a })),
    ],
    graine,
  )
  return (
    <div className="pile">
      <p className="muet">Les arguments des deux camps sont présentés mélangés, dans un ordre tiré au hasard à chaque visite.</p>
      <div className="liste-arguments">
        {melanges.map((x) => <CarteArgument key={x.cle} argument={x.a} camp={x.camp} />)}
      </div>

      <Experts q={q} />

      {q.cout_estime && (
        <div className="carte">
          <h3>Coût estimé de la mesure</h3>
          <p>
            <strong>
              {q.cout_estime.min === q.cout_estime.max
                ? formatValeur(q.cout_estime.min, q.cout_estime.unite)
                : `${formatNombre(q.cout_estime.min)} à ${formatValeur(q.cout_estime.max, q.cout_estime.unite)}`}
            </strong>
          </p>
          {q.cout_estime.note && <p>{q.cout_estime.note}</p>}
          <SourcesDepliables ids={q.cout_estime.source_ids} />
        </div>
      )}
    </div>
  )
}

function Experts({ q }: { q: Question }) {
  return (
    <div className="carte">
      <h3>Ce que disent les experts</h3>
      <p><strong>{LIBELLES_CONSENSUS[q.consensus_experts]}</strong></p>
      {q.consensus_note.trim() !== '' && <p><TexteLexique texte={q.consensus_note} /></p>}
      {q.consensus_experts !== 'non_applicable' && <SourcesDepliables ids={q.consensus_source_ids} />}
    </div>
  )
}

function Propositions({ q, graine }: { q: Question; graine: number }) {
  const { textes, nbSansPosition: n } = textesPropositions(q, content.candidats)
  const ordre = melanger(textes, graine ^ 0x9e3779b9)
  if (ordre.length === 0) return <p>Aucune proposition vérifiée n’est disponible pour cette question.</p>
  return (
    <div className="pile">
      <p className="muet">
        Propositions tirées des positions vérifiées des candidats et partis, sans leurs noms et dans un ordre aléatoire.
        Une même proposition défendue par plusieurs n’apparaît qu’une fois. Leurs auteurs et leurs sources seront
        dévoilés à la révélation finale.
      </p>
      <ul className="liste-propositions">
        {ordre.map((t, i) => (
          <li key={t} className="carte proposition">
            <h3>Proposition {lettre(i)}</h3>
            <p>{t}</p>
          </li>
        ))}
      </ul>
      {n > 0 && (
        <p className="muet petit">
          {n} candidat{n > 1 ? 's' : ''} ou parti{n > 1 ? 's' : ''} sans position vérifiée sur cette question
          (position à vérifier ou non positionné) : non affiché{n > 1 ? 's' : ''} ici, détaillé{n > 1 ? 's' : ''} après la révélation.
        </p>
      )}
    </div>
  )
}

type Cible = 'formulaire' | 'reponse' | null

function EtapeReponse({ q, graine }: { q: Question; graine: number }) {
  const etat = useEtat()
  const reponse = etat.reponses[q.id]
  const [edition, setEdition] = useState<{ declencheur?: string } | null>(null)
  // Région d'annonce TOUJOURS montée (seul son texte change), pour être lue par les lecteurs d'écran.
  const [annonce, setAnnonce] = useState('')
  // Où placer le focus après une bascule formulaire <-> récapitulatif (le bouton activé disparaît).
  const [cible, setCible] = useState<Cible>(null)
  const zone = useRef<HTMLDivElement>(null)
  const titreReponse = useRef<HTMLHeadingElement>(null)
  const debutFormulaire = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (cible === 'reponse') titreReponse.current?.focus()
    if (cible === 'formulaire') debutFormulaire.current?.focus()
  }, [cible, edition, reponse])

  const ouvrir = (declencheur?: string) => {
    setEdition(declencheur ? { declencheur } : {})
    setCible('formulaire')
    setAnnonce('Formulaire de modification de ta réponse ouvert.')
    zone.current?.scrollIntoView?.({ block: 'start' })
  }

  let corps
  if (!reponse || edition) {
    corps = (
      <FormulaireReponse
        q={q}
        refDebut={debutFormulaire}
        initiale={reponse ? { position: reponse.position, importance: reponse.importance } : undefined}
        declencheurInitial={reponse ? (edition?.declencheur ?? '') : undefined}
        onAnnuler={reponse ? () => { setEdition(null); setCible('reponse'); setAnnonce('Modification annulée.') } : undefined}
        onValider={(position, importance, declencheur) => {
          store.repondre({ question_id: q.id, position, importance }, declencheur, versionFiche(q))
          setEdition(null)
          setCible('reponse')
          setAnnonce(`Réponse enregistrée : ${libellePosition(position)}.`)
        }}
      />
    )
  } else {
    const avocat = melanger(argumentsAvocat(q, reponse.position), graine ^ 0x5bd1e995)
    const tensions = reponse.position === null ? [] : questionsEnTension(q, content.questions, etat.reponses)
    corps = (
      <>
        <div className="carte reponse-enregistree">
          <h3 ref={titreReponse} tabIndex={-1} className="titre-reponse">Ta réponse</h3>
          <p>
            <strong>{libellePosition(reponse.position)}</strong>
            {reponse.position !== null && <> · importance : {LIBELLES_IMPORTANCE[reponse.importance].toLowerCase()}</>}
          </p>
          {reponse.position === null && <p className="muet">Cette question est exclue de ton score.</p>}
          {ficheChangee(etat, q) && (
            <p>
              <button
                type="button"
                className="bouton"
                onClick={() => {
                  store.confirmer(q.id, versionFiche(q))
                  setCible('reponse')
                  setAnnonce('Réponse gardée.')
                }}
              >
                Je garde ma réponse
              </button>
            </p>
          )}
          <button type="button" className="bouton bouton-secondaire" onClick={() => ouvrir()}>Modifier ma réponse</button>
        </div>

        {!q.parcours && <section className="bonus pile" aria-labelledby="avocat-titre">
          <h3 id="avocat-titre">Avocat du diable</h3>
          <p className="muet">
            {reponse.position !== null && reponse.position !== 0
              ? 'Voici l’argument le plus fort du camp opposé à ta position.'
              : 'Voici l’argument le plus fort de chaque camp, dans un ordre tiré au hasard.'}
          </p>
          {avocat.map((x) => <CarteArgument key={x.camp} argument={x.argument} camp={x.camp} />)}
          <button type="button" className="bouton bouton-secondaire" onClick={() => ouvrir('avocat_du_diable')}>
            Cet argument me fait revoir ma réponse
          </button>
        </section>}

        {tensions.length > 0 && (
          <section className="bonus carte pile" aria-labelledby="coherence-titre">
            <h3 id="coherence-titre">À mettre en regard</h3>
            <p>
              Cette question est liée à {tensions.length > 1 ? 'd’autres questions' : 'une autre question'} auxquelles tu as déjà répondu
              (par exemple parce qu’elles pèsent sur le même budget). Les deux réponses peuvent tout à fait coexister ;
              c’est simplement un arbitrage à garder en tête.
            </p>
            <ul>
              {tensions.map((t) => (
                <li key={t.id}>
                  <a href={href({ nom: 'question', id: t.id })}>{t.intitule}</a> — ta réponse : {libellePosition(etat.reponses[t.id].position)}
                </li>
              ))}
            </ul>
            <button type="button" className="bouton bouton-secondaire" onClick={() => ouvrir('coherence')}>
              Revoir ma réponse ici
            </button>
          </section>
        )}

        {(q.cout_estime || content.questions.some((x) => x.cout_estime)) && <EnveloppeBudgetaire />}
      </>
    )
  }

  return (
    <div className="pile" ref={zone}>
      <p className="sr-only" role="status">{annonce}</p>
      {corps}
    </div>
  )
}

/** Déclencheurs proposés quand le joueur modifie une réponse (journal de bord, cahier §4.2). */
const CHOIX_DECLENCHEUR = Object.keys(LIBELLES_DECLENCHEUR)

function FormulaireReponse({
  q, initiale, declencheurInitial, onValider, onAnnuler, refDebut,
}: {
  q: Question
  initiale?: { position: ValeurPosition | null; importance: Importance }
  /** Défini quand on modifie une réponse existante : propose de dire ce qui a fait changer d'avis. */
  declencheurInitial?: string
  onValider: (position: ValeurPosition | null, importance: Importance, declencheur?: string) => void
  onAnnuler?: () => void
  refDebut?: Ref<HTMLParagraphElement>
}) {
  const idDeclencheur = useId()
  const idAutre = useId()
  const [position, setPosition] = useState<ValeurPosition | null | undefined>(initiale?.position)
  const [importance, setImportance] = useState<Importance | undefined>(
    initiale && initiale.position !== null ? initiale.importance : undefined,
  )
  const connu = declencheurInitial === undefined || declencheurInitial === '' || CHOIX_DECLENCHEUR.includes(declencheurInitial)
  const [declencheur, setDeclencheur] = useState(connu ? (declencheurInitial ?? '') : 'autre')
  const [autre, setAutre] = useState(connu ? '' : (declencheurInitial ?? ''))
  const [erreur, setErreur] = useState<string | null>(null)
  return (
    <form
      className="formulaire-reponse pile"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (position === undefined) return setErreur('Choisis une position, ou « Je ne sais pas ».')
        if (position !== null && importance === undefined) return setErreur('Indique l’importance de cette question pour toi.')
        setErreur(null)
        const d = declencheur === 'autre' ? autre.trim() : declencheur
        onValider(position, position === null ? 0 : importance!, d || undefined)
      }}
    >
      <p className="rappel-intitule" ref={refDebut} tabIndex={-1}><strong>{q.intitule}</strong></p>
      <ChoixPosition valeur={position} onChange={setPosition} />
      <ChoixImportance valeur={importance} onChange={setImportance} desactive={position === null} />
      {declencheurInitial !== undefined && (
        <div className="champ-declencheur pile">
          <label htmlFor={idDeclencheur}>Qu’est-ce qui t’a fait revoir ta réponse ? (facultatif, noté dans ton journal)</label>
          <select id={idDeclencheur} value={declencheur} onChange={(e) => setDeclencheur(e.target.value)}>
            <option value="">Je préfère ne pas préciser</option>
            {CHOIX_DECLENCHEUR.map((k) => <option key={k} value={k}>{LIBELLES_DECLENCHEUR[k]}</option>)}
            <option value="autre">Autre raison…</option>
          </select>
          {declencheur === 'autre' && (
            <>
              <label htmlFor={idAutre}>Précise (texte libre, gardé sur ton appareil)</label>
              <input id={idAutre} type="text" value={autre} maxLength={200} onChange={(e) => setAutre(e.target.value)} />
            </>
          )}
        </div>
      )}
      {erreur && <p className="erreur" role="alert">{erreur}</p>}
      <div className="rangee-boutons">
        <button type="submit" className="bouton">Enregistrer ma réponse</button>
        {onAnnuler && <button type="button" className="bouton bouton-secondaire" onClick={onAnnuler}>Annuler</button>}
      </div>
    </form>
  )
}
