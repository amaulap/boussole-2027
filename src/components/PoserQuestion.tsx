/**
 * « Ma question n'est pas là » : simple lien vers un formulaire externe. Rien n'est envoyé par l'app elle-même.
 * Seuls le sujet et la mesure sont ajoutés à l'adresse, jamais une réponse du lecteur.
 */
import { ADRESSE_FORMULAIRE, lienQuestion } from '../util/formulaire'

export default function PoserQuestion({ sujet, mesure, base = ADRESSE_FORMULAIRE }: { sujet: string; mesure?: string; base?: string }) {
  if (!base) return null
  return (
    <p className="petit">
      <a href={lienQuestion(base, sujet, mesure)} target="_blank" rel="noopener noreferrer">Ma question n’est pas là</a>{' '}
      <span className="muet">(ouvre un formulaire sur un autre site : ta question y sera envoyée, pas tes réponses)</span>
    </p>
  )
}
