/**
 * « Ma question n'est pas là » : simple lien vers le formulaire externe. Rien n'est envoyé par l'app elle-même.
 * Seuls l'écran et la mesure sont ajoutés à l'adresse, jamais une réponse du lecteur.
 */
import { ADRESSE_FORMULAIRE } from '../util/adresseFormulaire'
import { lienRetour } from '../util/formulaire'

export default function PoserQuestion({ sujet, mesure, base = ADRESSE_FORMULAIRE }: { sujet: string; mesure?: string; base?: string }) {
  if (!base) return null
  const repere = { page: `question/${sujet}`, ancre: mesure ? `mesure:${mesure}` : undefined, endroit: 'Ma question n’est pas là' }
  return (
    <p className="petit">
      <a href={lienRetour(base, repere, __VERSION__)} target="_blank" rel="noopener noreferrer">Ma question n’est pas là</a>{' '}
      <span className="muet">(ouvre un formulaire sur un autre site : ta question y sera envoyée, pas tes réponses)</span>
    </p>
  )
}
