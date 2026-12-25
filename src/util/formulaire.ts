/** Ce qu'un retour emporte avec lui, partagé entre l'app et les scripts qui créent et relisent le formulaire. */

/** Ce qui accompagne un retour pour savoir de quoi il parle. Jamais une réponse, un pari ou un résultat du lecteur. */
export interface Repere {
  /** Adresse de l'écran, sans « #/ » : « question/energie_taxe_carbone ». */
  page: string
  /** Repères techniques traversés, du plus large au plus précis : « pari:rural > indicateur:energie_x ». */
  ancre?: string
  /** Titres au-dessus du passage, tels que le lecteur les voit. */
  endroit?: string
  /** Le passage visé, mot pour mot. */
  extrait?: string
  /** Le paragraphe entier, quand le lecteur n'a choisi que quelques mots. */
  contexte?: string
}

/** Champs cachés du formulaire : les mêmes noms servent à le créer, à le remplir et à le relire. */
export const CHAMPS = ['page', 'ancre', 'endroit', 'extrait', 'contexte', 'version'] as const
export const MAX_CHAMP = 400

export function lienRetour(base: string, r: Repere, version: string): string {
  const u = new URL(base)
  const valeurs: Record<string, string | undefined> = { ...r, version }
  for (const c of CHAMPS) {
    const v = valeurs[c]
    if (v) u.searchParams.set(c, v.length > MAX_CHAMP ? `${v.slice(0, MAX_CHAMP - 1)}…` : v)
  }
  return u.href
}
