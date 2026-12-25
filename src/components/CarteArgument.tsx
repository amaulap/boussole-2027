/**
 * <CarteArgument argument={a} camp?="pour|contre" />
 * Gabarit unique pour tous les arguments (même mise en forme quel que soit le camp) : camp en texte,
 * étiquette de nature, texte, sources dépliables. Un argument de « valeur » peut ne citer aucune source.
 */
import type { Argument } from '../content/schemas'
import EtiquetteNature from './EtiquetteNature'
import SourcesDepliables from './SourcesDepliables'
import TexteLexique from './TexteLexique'

interface Props {
  argument: Argument
  camp?: 'pour' | 'contre'
}

export default function CarteArgument({ argument: a, camp }: Props) {
  return (
    <article className="carte argument">
      <div className="argument-meta">
        {camp && <span className="camp">{camp === 'pour' ? 'Argument pour la mesure' : 'Argument contre la mesure'}</span>}
        <EtiquetteNature nature={a.nature} />
      </div>
      <p className="argument-texte"><TexteLexique texte={a.texte} /></p>
      {a.conclusion && <p className="argument-conclusion"><strong>Ce que ce camp en conclut :</strong> <TexteLexique texte={a.conclusion} /></p>}
      <SourcesDepliables
        ids={a.source_ids}
        vide={a.nature === 'valeur' ? 'Argument de valeur : il ne repose pas sur une donnée chiffrée.' : 'Aucune source citée.'}
      />
    </article>
  )
}
