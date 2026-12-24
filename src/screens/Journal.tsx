/**
 * Journal de bord (cahier des charges §4.2) : historique des changements d'avis du joueur
 * et de ce qui les a provoqués. Les données viennent uniquement du stockage local.
 */
import { insecables } from '../util/lexique'
import { useId, useState } from 'react'
import { content, questionParId, themeParId } from '../content/load'
import { href } from '../router'
import { useEtat, type EntreeJournal } from '../state/store'
import { LIBELLES_IMPORTANCE_COURT, libelleDeclencheur, libellePosition } from '../util/libelles'
import './resultats.css'

function libelleImportance(i: number): string {
  return LIBELLES_IMPORTANCE_COURT[i as 0 | 1 | 2 | 3] ?? String(i)
}

function libelleEtat(x: EntreeJournal['apres']): string {
  // « Je ne sais pas » est exclu du score : son importance n'a pas de sens, on ne l'affiche pas.
  if (x.position === null) return libellePosition(null)
  return `${libellePosition(x.position)} (importance ${libelleImportance(x.importance)})`
}

function dateLocale(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
}

const TOUS = '__tous__'

export default function Journal() {
  const etat = useEtat()
  const [theme, setTheme] = useState<string>(TOUS)
  const [premieres, setPremieres] = useState(false)
  const idFiltre = useId()

  const themes = [...content.themes].sort((a, b) => a.ordre - b.ordre)
  const entrees = etat.journal
    .map((e, i) => ({ e, i }))
    // ordre chronologique (le plus ancien en premier), stable pour des horodatages identiques
    .sort((a, b) => a.e.date.localeCompare(b.e.date) || a.i - b.i)
    .filter(({ e }) => premieres || e.avant !== null)
    .filter(({ e }) => theme === TOUS || questionParId.get(e.question_id)?.theme_id === theme)

  const aucunChangement = etat.journal.every((e) => e.avant === null)

  return (
    <section className="journal" aria-labelledby="titre-journal">
      <h1 id="titre-journal">Journal de bord</h1>
      <p className="intro">
        L’historique de tes changements d’avis et de ce qui les a provoqués. Il reste sur cet appareil.
      </p>

      {etat.journal.length === 0 ? (
        <p className="vide" role="status">
          Ton journal est vide : tu n’as encore répondu à aucune question.{' '}
          <a href={href({ nom: 'carte' })}>Commencer une quête</a>
        </p>
      ) : (
        <>
          <div className="journal-filtres">
            <label htmlFor={idFiltre}>Thème</label>
            <select id={idFiltre} value={theme} onChange={(ev) => setTheme(ev.target.value)}>
              <option value={TOUS}>Tous les thèmes</option>
              {themes.map((t) => (
                <option key={t.id} value={t.id}>{t.titre}</option>
              ))}
            </select>
            <label className="case">
              <input type="checkbox" checked={premieres} onChange={(ev) => setPremieres(ev.target.checked)} />
              Afficher aussi les premières réponses
            </label>
          </div>

          {entrees.length === 0 ? (
            <p className="vide" role="status">
              {aucunChangement && !premieres
                ? 'Aucun changement d’avis pour l’instant : tu n’as encore modifié aucune réponse.'
                : 'Aucune entrée pour ce filtre.'}
            </p>
          ) : (
            <ol className="journal-liste">
              {entrees.map(({ e, i }) => {
                const q = questionParId.get(e.question_id)
                const t = q ? themeParId.get(q.theme_id) : undefined
                return (
                  <li key={`${e.date}-${i}`} className="journal-entree">
                    <p className="journal-meta">
                      <time dateTime={e.date}>{dateLocale(e.date)}</time>
                      {t && <span> · {t.titre}</span>}
                    </p>
                    <p className="journal-question">
                      {q ? (
                        <a href={href({ nom: 'question', id: q.id })}>{insecables(q.intitule)}</a>
                      ) : (
                        <>Question retirée du contenu ({e.question_id})</>
                      )}
                    </p>
                    <p className="journal-changement">
                      {e.avant ? (
                        <>
                          <span className="avant">{libelleEtat(e.avant)}</span>
                          <span aria-hidden="true"> → </span>
                          <span className="sr-only"> devient </span>
                          <span className="apres">{libelleEtat(e.apres)}</span>
                        </>
                      ) : (
                        <>Première réponse : <span className="apres">{libelleEtat(e.apres)}</span></>
                      )}
                    </p>
                    <p className="journal-declencheur">Déclencheur : {libelleDeclencheur(e.declencheur)}</p>
                  </li>
                )
              })}
            </ol>
          )}
        </>
      )}
    </section>
  )
}
