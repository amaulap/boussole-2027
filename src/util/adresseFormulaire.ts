/**
 * Le formulaire de retours (site externe). Une seule adresse, dans le fichier `.env` (VITE_FORMULAIRE).
 * Vide : aucun lien n'apparaît nulle part. L'app n'envoie rien elle-même : elle prépare un lien que le lecteur ouvre.
 */
export const ADRESSE_FORMULAIRE: string = import.meta.env.VITE_FORMULAIRE ?? ''
