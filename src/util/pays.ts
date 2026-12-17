/** Noms français des codes pays utilisés dans comparaisons_ue (code inconnu => code affiché tel quel). */
const NOMS: Record<string, string> = {
  FR: 'France', DE: 'Allemagne', IT: 'Italie', ES: 'Espagne', PT: 'Portugal', BE: 'Belgique',
  NL: 'Pays-Bas', LU: 'Luxembourg', AT: 'Autriche', IE: 'Irlande', DK: 'Danemark', SE: 'Suède',
  FI: 'Finlande', PL: 'Pologne', CZ: 'Tchéquie', SK: 'Slovaquie', HU: 'Hongrie', SI: 'Slovénie',
  HR: 'Croatie', RO: 'Roumanie', BG: 'Bulgarie', GR: 'Grèce', EL: 'Grèce', CY: 'Chypre', MT: 'Malte',
  EE: 'Estonie', LV: 'Lettonie', LT: 'Lituanie', UK: 'Royaume-Uni', GB: 'Royaume-Uni', CH: 'Suisse',
  NO: 'Norvège', UE27: 'Union européenne (27)',
}
export function nomPays(code: string): string {
  return NOMS[code] ?? code
}
