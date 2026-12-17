/**
 * <EnveloppeBudgetaire />
 * Compteur « impact sur le déficit » (cahier §4.2) : somme des coûts estimés (min–max, par unité) des mesures
 * que le joueur soutient (position > 0), comparée à l'indicateur de référence du budget de l'État
 * (indicateur portant `role: "reference_budget_etat"` dans /content). Référence absente => « donnée non disponible ».
 * La part en % n'est calculée que si l'unité du coût est identique à celle de la référence.
 */
import { content, indicateurParId } from '../content/load'
import { href } from '../router'
import { useEtat } from '../state/store'
import { calculerEnveloppe, partDeLaReference, referenceBudget } from '../util/budget'
import { formatNombre, formatValeur } from '../util/format'
import SourcesDepliables from './SourcesDepliables'

const fourchette = (min: number, max: number, unite: string) =>
  min === max ? formatValeur(min, unite) : `${formatNombre(min)} à ${formatValeur(max, unite)}`

export default function EnveloppeBudgetaire() {
  const etat = useEtat()
  const totaux = calculerEnveloppe(content.questions, etat.reponses)
  const ref = referenceBudget(indicateurParId)
  return (
    <section className="carte enveloppe" aria-labelledby="enveloppe-titre">
      <h3 id="enveloppe-titre">Enveloppe budgétaire</h3>
      <p className="muet">
        Somme des coûts estimés des mesures que tu soutiens (réponses « pour »), d’après les sources citées pour chaque mesure.
      </p>
      {totaux.length === 0 ? (
        <p>Aucune mesure chiffrée soutenue pour l’instant.</p>
      ) : (
        totaux.map((t) => {
          const part = ref ? partDeLaReference(t, ref) : null
          return (
            <div key={t.unite} className="enveloppe-total">
              <p className="enveloppe-chiffre">
                <strong>{fourchette(t.min, t.max, t.unite)}</strong>
              </p>
              {part && (
                <p>
                  Soit environ {formatNombre(part.min)} % à {formatNombre(part.max)} % de la référence ci-dessous.
                </p>
              )}
              {ref && !part && <p className="muet">Unité différente de la référence : comparaison non calculée.</p>}
              <details>
                <summary>Détail ({t.lignes.length} mesure{t.lignes.length > 1 ? 's' : ''})</summary>
                <ul>
                  {t.lignes.map((l) => (
                    <li key={l.question_id}>
                      <a href={href({ nom: 'question', id: l.question_id })}>{l.intitule}</a> : {fourchette(l.min, l.max, l.unite)}
                      <SourcesDepliables ids={l.source_ids} />
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          )
        })
      )}
      <h4>Ordre de grandeur de référence</h4>
      {ref ? (
        <div>
          <p>
            {ref.indicateur.titre} : <strong>{formatValeur(ref.point.valeur, ref.indicateur.unite)}</strong> ({ref.point.periode})
          </p>
          <SourcesDepliables ids={ref.indicateur.source_ids} />
        </div>
      ) : (
        <p className="donnee-indisponible">Donnée non disponible.</p>
      )}
    </section>
  )
}
