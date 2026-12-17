/**
 * <SourcesDepliables ids={['source_id', …]} libelle?="Sources" vide?="…" />
 * Liste dépliable de sources du registre content/sources.json : organisme, titre, lien (nouvel onglet,
 * rel="noopener noreferrer"), date de consultation. Déplier marque les sources comme consultées
 * (store.sourceConsultee, stocké en local uniquement). Id inconnu => signalé, jamais inventé.
 */
import { sourceParId } from '../content/load'
import { store } from '../state/store'
import { formatDate } from '../util/format'

interface Props {
  ids: string[]
  libelle?: string
  /** Texte affiché quand il n'y a aucune source (ex. argument de valeur). Défaut : « Aucune source citée ». */
  vide?: string
}

export default function SourcesDepliables({ ids, libelle = 'Sources', vide = 'Aucune source citée.' }: Props) {
  const uniques = [...new Set(ids)]
  if (uniques.length === 0) return <p className="sources-vide muet">{vide}</p>
  return (
    <details
      className="sources"
      onToggle={(e) => {
        if (e.currentTarget.open) uniques.forEach((id) => store.sourceConsultee(id))
      }}
    >
      <summary>
        {libelle} ({uniques.length})
      </summary>
      <ul>
        {uniques.map((id) => {
          const s = sourceParId.get(id)
          if (!s) return <li key={id} className="source-inconnue">Source introuvable dans le registre (« {id} »).</li>
          return (
            <li key={id}>
              <span className="source-organisme">{s.organisme}</span>
              {' — '}
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.titre}
                <span className="sr-only"> (s’ouvre dans un nouvel onglet)</span>
              </a>
              {s.factice && <span className="tag-factice">FACTICE</span>}
              <span className="source-date muet">
                {s.date_publication && <> Publié le {formatDate(s.date_publication)}.</>} Consulté le {formatDate(s.date_consultation)}.
              </span>
            </li>
          )
        })}
      </ul>
    </details>
  )
}
