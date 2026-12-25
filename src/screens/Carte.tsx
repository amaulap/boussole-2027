import { insecables } from '../util/lexique'
import { content, questionParId, questionsDuTheme } from '../content/load'
import { href } from '../router'
import { ficheChangee, useEtat } from '../state/store'
import { decrireBadge, useAttribuerBadges } from '../state/badges'
import './pages.css'

export default function Carte() {
  const etat = useEtat()
  useAttribuerBadges(etat, content)

  const themes = [...content.themes].sort((a, b) => a.ordre - b.ordre)
  const badges = etat.badges.map((id) => decrireBadge(id, content)).filter((b) => b !== null)

  return (
    <section className="page" aria-labelledby="titre-carte">
      <h1 id="titre-carte">Carte des quêtes</h1>
      <p>
        Chaque thème est une quête. Réponds aux questions dans l’ordre que tu veux ; « je ne sais pas » compte comme
        une question vue (elle est simplement exclue du score).
      </p>

      {themes.length === 0 && <p>Aucune quête disponible pour l’instant.</p>}

      <ul className="quetes">
        {themes.map((t) => {
          const qs = questionsDuTheme(t.id)
          const chapitres = t.chapitres ?? [{ titre: '', questions: qs.map((q) => ({ id: q.id, court: '', icone: '' })) }]
          const vues = qs.filter((q) => q.id in etat.reponses)
          const nsp = vues.filter((q) => etat.reponses[q.id].position === null).length
          const idTitre = `quete-${t.id}`
          return (
            <li key={t.id} className="quete" data-theme={t.id}>
              <div className="quete-tete">
                <h2 id={idTitre}>
                  <span aria-hidden="true">{t.icone}</span> {t.titre}
                </h2>
                <p>{t.description}</p>
              </div>
              {qs.length === 0 ? (
                <p className="discret">Aucune question pour l’instant.</p>
              ) : (
                <>
                  <p id={`${idTitre}-progression`}>
                    {vues.length} / {qs.length} {qs.length > 1 ? 'questions vues' : 'question vue'}
                    {nsp > 0 && ` (dont ${nsp} « je ne sais pas »)`}
                    {vues.length === qs.length && ' — quête terminée'}
                  </p>
                  <progress
                    max={qs.length}
                    value={vues.length}
                    aria-labelledby={`${idTitre}-progression`}
                  />
                  {chapitres.map((ch) => (
                    <section key={ch.titre} className="chapitre">
                      {ch.titre && <h3>{ch.titre}</h3>}
                      <ul className="questions">
                        {ch.questions.map((v) => {
                          const q = questionParId.get(v.id)
                          if (!q) return null
                          const r = etat.reponses[q.id]
                          const statut = !r ? 'à faire' : r.position === null ? 'je ne sais pas' : 'répondue'
                          return (
                            <li key={q.id} className={r ? 'vue' : undefined}>
                              {v.icone && <span className="question-icone" aria-hidden="true">{v.icone}</span>}
                              <div>
                                <a href={href({ nom: 'question', id: q.id })}>
                                  {v.court && <strong>{v.court}<span className="sr-only"> : </span></strong>}
                                  <span>{insecables(q.intitule)}</span>
                                </a>
                                <span className="etat-question">{r && <span aria-hidden="true">✓ </span>}{statut}</span>
                                {ficheChangee(etat, q) && <span className="fiche-changee">Mise à jour depuis ta réponse</span>}
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                    </section>
                  ))}
                </>
              )}
            </li>
          )
        })}
      </ul>

      <h2>Mes badges</h2>
      <p className="discret">
        Les badges récompensent l’exploration (questions vues, sources consultées, mini-jeux), jamais une opinion ni un
        candidat.
      </p>
      {badges.length === 0 ? (
        <p>Aucun badge pour l’instant.</p>
      ) : (
        <ul className="badges">
          {badges.map((b) => (
            <li key={b.id}>
              <strong>{b.titre}</strong> — {b.description}
            </li>
          ))}
        </ul>
      )}

      <div className="actions">
        <a className="bouton secondaire" href={href({ nom: 'resultats' })}>Voir mes résultats</a>
      </div>
    </section>
  )
}
