/** Page Lexique : toutes les définitions, avec recherche, filtre par thème et questions concernées. */
import { useEffect, useMemo, useState } from 'react'
import SourcesDepliables from '../components/SourcesDepliables'
import { content, lexique } from '../content/load'
import { href } from '../router'
import { chercherTermes, questionsDuTerme } from '../util/lexique'

export default function Lexique({ id }: { id?: string }) {
  const [recherche, setRecherche] = useState('')
  const [theme, setTheme] = useState('')
  const themes = content.themes.filter((t) => lexique.some((x) => x.theme_ids.includes(t.id)))
  const termes = chercherTermes(lexique, recherche).filter((t) => !theme || t.theme_ids.includes(theme))
  const questions = useMemo(() => new Map(lexique.map((t) => [t.id, questionsDuTerme(t, content.questions)])), [])
  useEffect(() => {
    if (id) document.getElementById(`terme-${id}`)?.scrollIntoView?.({ block: 'start' })
  }, [id])
  return (
    <section className="page pile" aria-labelledby="titre-lexique">
      <h1 id="titre-lexique">Lexique</h1>
      <p>Les mots et les sigles qui reviennent dans les questions, expliqués simplement. Chaque définition a sa source.</p>
      <div className="lexique-filtres">
        <label>
          Chercher un mot
          <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="PIB, dette…" />
        </label>
        <label>
          Thème
          <select value={theme} onChange={(e) => setTheme(e.target.value)}>
            <option value="">Tous les thèmes</option>
            {themes.map((t) => <option key={t.id} value={t.id}>{t.titre}</option>)}
          </select>
        </label>
      </div>
      <p className="muet" role="status">
        {termes.length === 0 ? 'Aucun mot trouvé.' : `${termes.length} mot${termes.length > 1 ? 's' : ''}`}
      </p>
      {termes.map((t) => {
        const liees = questions.get(t.id) ?? []
        return (
          <article key={t.id} id={`terme-${t.id}`} className="carte terme" data-ancre={`lexique:${t.id}`}>
            <h2>{t.terme}</h2>
            <p>{t.definition}</p>
            <p><strong>Pourquoi ça compte :</strong> {t.pourquoi}</p>
            {liees.length > 0 && (
              <details>
                <summary>Questions concernées ({liees.length})</summary>
                <ul>{liees.map((q) => <li key={q.id}><a href={href({ nom: 'question', id: q.id })}>{q.intitule}</a></li>)}</ul>
              </details>
            )}
            <SourcesDepliables ids={t.source_ids} />
          </article>
        )
      })}
    </section>
  )
}
