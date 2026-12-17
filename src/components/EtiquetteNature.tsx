/**
 * <EtiquetteNature nature="fait|projection|valeur" />
 * Badge indiquant la nature d'une donnée ou d'un argument (cahier §1.1).
 * L'information passe par le TEXTE (et un symbole + un style de bordure), jamais par la couleur seule.
 */
import { LIBELLES_NATURE } from '../util/libelles'

export type Nature = keyof typeof LIBELLES_NATURE

const SYMBOLE: Record<Nature, string> = { fait: '●', projection: '◐', valeur: '◆' }

export default function EtiquetteNature({ nature }: { nature: Nature }) {
  const l = LIBELLES_NATURE[nature]
  return (
    <span className={`nature nature-${nature}`} title={l.long}>
      <span aria-hidden="true">{SYMBOLE[nature]}</span> {l.court}
      <span className="sr-only"> — {l.long}</span>
    </span>
  )
}
