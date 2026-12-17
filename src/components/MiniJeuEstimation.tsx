/**
 * <MiniJeuEstimation question={q} verrouille?={bool} />
 * Mini-jeu d'estimation (cahier §4.1.3.1) : le joueur devine une valeur, PUIS voit la vraie valeur de
 * l'indicateur (période, unité, source) et l'écart. Enregistré via store.estimer (local uniquement).
 * Si l'indicateur ou la période manque : « donnée non disponible » (jamais de valeur inventée).
 * `verrouille` : la vraie valeur est déjà affichée ailleurs (tableau de bord) ; sans estimation enregistrée,
 * le mini-jeu n'est plus proposé (on ne peut pas « deviner » une valeur qu'on a sous les yeux).
 */
import { useEffect, useId, useRef, useState } from 'react'
import type { Question } from '../content/schemas'
import { indicateurParId } from '../content/load'
import { store, useEtat } from '../state/store'
import { ecartRelatif, formatEcart, formatPourcentSigne, formatValeur, lireNombre } from '../util/format'
import { pointDeReference } from '../util/indicateur'
import EtiquetteNature from './EtiquetteNature'
import SourcesDepliables from './SourcesDepliables'

export default function MiniJeuEstimation({ question: q, verrouille = false }: { question: Question; verrouille?: boolean }) {
  const etat = useEtat()
  const champ = useId()
  const [saisie, setSaisie] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  // Après validation, le formulaire disparaît : le focus va sur le résultat (sinon il retombe sur <body>).
  const [vientDEstimer, setVientDEstimer] = useState(false)
  const resultat = useRef<HTMLDivElement>(null)
  const est = etat.estimations[q.id]
  useEffect(() => {
    if (vientDEstimer && est) resultat.current?.focus()
  }, [vientDEstimer, est])
  const qe = q.question_estimation
  if (!qe) return null
  const ind = indicateurParId.get(qe.indicateur_id)
  const point = ind ? pointDeReference(ind, qe.periode) : null

  if (!ind || !point) {
    return <p className="alerte">Donnée non disponible : la valeur de référence de ce mini-jeu manque dans le contenu.</p>
  }

  if (est) {
    const ecart = est.valeur_devinee - point.valeur
    const rel = ecartRelatif(est.valeur_devinee, point.valeur)
    return (
      <div className="estimation-resultat" ref={resultat} tabIndex={-1} aria-label="Résultat de ton estimation">
        <p>{qe.enonce}</p>
        <dl className="liste-def">
          <dt>Ton estimation</dt>
          <dd>{formatValeur(est.valeur_devinee, ind.unite)}</dd>
          <dt>Valeur ({point.periode})</dt>
          <dd><strong>{formatValeur(point.valeur, ind.unite)}</strong> <EtiquetteNature nature={ind.nature} /></dd>
          <dt>Écart</dt>
          <dd>
            {formatEcart(ecart, ind.unite)}
            {rel !== null && <> ({formatPourcentSigne(rel)})</>}
          </dd>
        </dl>
        <p className="muet">Indicateur : {ind.titre}.</p>
        <SourcesDepliables ids={ind.source_ids} />
      </div>
    )
  }

  if (verrouille) {
    return (
      <p className="muet">
        Estimation passée : la valeur est affichée dans les chiffres ci-dessous. Le mini-jeu n’est plus proposé pour
        cette question.
      </p>
    )
  }

  return (
    <form
      className="estimation"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        const v = lireNombre(saisie)
        if (v === null) {
          setErreur('Saisis un nombre (par exemple 12 ou 12,5).')
          return
        }
        setErreur(null)
        store.estimer({ question_id: q.id, indicateur_id: ind.id, valeur_devinee: v, valeur_reelle: point.valeur })
        setVientDEstimer(true)
      }}
    >
      <label htmlFor={champ}>{qe.enonce}</label>
      <div className="estimation-saisie">
        <input
          id={champ}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={`${champ}-unite${erreur ? ` ${champ}-err` : ''}`}
        />
        <span id={`${champ}-unite`} className="unite">{ind.unite}</span>
      </div>
      {erreur && <p id={`${champ}-err`} className="erreur" role="alert">{erreur}</p>}
      <button type="submit" className="bouton">Valider mon estimation</button>
    </form>
  )
}
