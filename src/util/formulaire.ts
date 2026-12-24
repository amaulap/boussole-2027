/** Adresse du formulaire. Vide : le lien n'apparaît nulle part. */
export const ADRESSE_FORMULAIRE = ''

export function lienQuestion(base: string, sujet: string, mesure?: string): string {
  const u = new URL(base)
  u.searchParams.set('sujet', sujet)
  if (mesure) u.searchParams.set('mesure', mesure)
  return u.href
}
