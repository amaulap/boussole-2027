/**
 * <ChoixImportance valeur={…} onChange={(v) => …} desactive?={false} />
 * Importance donnée à une question, 0 (pas importante) à 3 (très importante). Radios natifs dans un fieldset.
 */
import { useId } from 'react'
import { LIBELLES_IMPORTANCE, VALEURS_IMPORTANCE } from '../util/libelles'

export type Importance = 0 | 1 | 2 | 3

interface Props {
  valeur: Importance | undefined
  onChange: (v: Importance) => void
  desactive?: boolean
  legende?: string
}

export default function ChoixImportance({ valeur, onChange, desactive = false, legende = 'Importance de cette question pour toi' }: Props) {
  const name = useId()
  return (
    <fieldset className="echelle echelle-importance" disabled={desactive}>
      <legend>{legende}</legend>
      <div className="echelle-options">
        {VALEURS_IMPORTANCE.map((v) => (
          <label key={v} className="echelle-option">
            <input type="radio" name={name} value={v} checked={valeur === v} onChange={() => onChange(v)} />
            <span>
              <span aria-hidden="true">{v} — </span>
              {LIBELLES_IMPORTANCE[v]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
