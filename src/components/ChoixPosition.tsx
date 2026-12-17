/**
 * <ChoixPosition valeur={…} onChange={(v) => …} legende?="…" avecJeNeSaisPas?={true} />
 * Échelle de position -2 … +2 (« Fortement contre » … « Fortement pour ») + « Je ne sais pas » (valeur null).
 * `valeur === undefined` : rien de choisi. Groupe de boutons radio natifs (clavier : flèches), dans un fieldset.
 */
import { useId } from 'react'
import type { ValeurPosition } from '../content/schemas'
import { LIBELLES_POSITION, VALEURS_POSITION } from '../util/libelles'

interface Props {
  valeur: ValeurPosition | null | undefined
  onChange: (v: ValeurPosition | null) => void
  legende?: string
  avecJeNeSaisPas?: boolean
}

export default function ChoixPosition({ valeur, onChange, legende = 'Ta position sur la mesure', avecJeNeSaisPas = true }: Props) {
  const name = useId()
  return (
    <fieldset className="echelle echelle-position">
      <legend>{legende}</legend>
      <div className="echelle-options">
        {VALEURS_POSITION.map((v) => (
          <label key={v} className="echelle-option">
            <input type="radio" name={name} value={v} checked={valeur === v} onChange={() => onChange(v)} />
            <span>{LIBELLES_POSITION[v]}</span>
          </label>
        ))}
      </div>
      {avecJeNeSaisPas && (
        <label className="echelle-option echelle-option-nsp">
          <input type="radio" name={name} value="nsp" checked={valeur === null} onChange={() => onChange(null)} />
          <span>Je ne sais pas (question exclue du score)</span>
        </label>
      )}
    </fieldset>
  )
}
