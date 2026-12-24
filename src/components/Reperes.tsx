/** Étape « Où on en est » : l'essentiel, le choix de mesures s'il y en a un, les cartes à creuser, puis les autres chiffres. */
import type { ParcoursInteractif, Question } from '../content/schemas'
import { indicateurParId } from '../content/load'
import CarteLieux from './CarteLieux'
import ChoixMesures from './ChoixMesures'
import ComparerVoies from './ComparerVoies'
import { GrilleCartes, LiensCartes } from './Creuser'
import { IndicateurParId } from './GraphIndicateur'
import PoserQuestion from './PoserQuestion'
import SourcesDepliables from './SourcesDepliables'
import TexteLexique from './TexteLexique'

export default function Reperes({ q, parcours, graine }: { q: Question; parcours: ParcoursInteractif; graine: number }) {
  const dejaVus = new Set(parcours.paris.map((p) => p.indicateur_id))
  const autres = q.indicateurs.filter((i) => !dejaVus.has(i))
  return (
    <div className="pile">
      <ul className="reperes">
        {parcours.reperes.map((r) => <li key={r.texte}><TexteLexique texte={r.texte} /><LiensCartes ids={r.cartes} /></li>)}
      </ul>
      <SourcesDepliables ids={parcours.reperes.flatMap((r) => r.source_ids)} />
      {parcours.lieux && <CarteLieux c={parcours.lieux} />}
      {parcours.simulateur && <ChoixMesures s={parcours.simulateur} graine={graine} sujet={q.id} />}
      {parcours.voies && <ComparerVoies v={parcours.voies} graine={graine} />}
      <GrilleCartes ids={parcours.cartes} />
      <PoserQuestion sujet={q.id} />
      {autres.map((id) => (
        <details key={id} className="carte">
          <summary>Pour aller plus loin : {indicateurParId.get(id)?.titre ?? id}</summary>
          <IndicateurParId id={id} />
        </details>
      ))}
    </div>
  )
}
