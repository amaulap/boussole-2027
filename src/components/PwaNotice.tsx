export type EtatPwa = 'aucun' | 'hors-ligne-pret' | 'mise-a-jour'

/** Notice discrète : l'app est utilisable hors ligne, ou une nouvelle version vient d'être installée. */
export default function PwaNotice({ etat, onFermer }: { etat: EtatPwa; onFermer: () => void }) {
  if (etat === 'aucun') return null
  return (
    <p className="alerte" role="status" style={{ margin: '0.5rem 1rem' }}>
      {etat === 'hors-ligne-pret'
        ? 'Disponible hors ligne : tout est enregistré sur cet appareil.'
        : 'Nouvelle version installée : elle sera active au prochain rechargement.'}{' '}
      <button type="button" className="bouton-lien" onClick={onFermer}>
        Fermer
      </button>
    </p>
  )
}
