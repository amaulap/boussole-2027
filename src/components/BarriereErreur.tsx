/**
 * <BarriereErreur>…</BarriereErreur>
 * Filet de sécurité : si un écran plante (ex. données locales inattendues), on affiche un message
 * et un bouton pour effacer les données locales, au lieu d'une page blanche. Rien n'est envoyé nulle part.
 */
import { Component, type ReactNode } from 'react'
import { store } from '../state/store'

interface Etat {
  erreur: boolean
}

export default class BarriereErreur extends Component<{ children: ReactNode }, Etat> {
  state: Etat = { erreur: false }

  static getDerivedStateFromError(): Etat {
    return { erreur: true }
  }

  private effacer = () => {
    store.toutEffacer()
    this.setState({ erreur: false })
  }

  render() {
    if (!this.state.erreur) return this.props.children
    return (
      <section className="pile" role="alert">
        <h1>Un problème est survenu</h1>
        <p>
          Cet écran n’a pas pu s’afficher. Cela peut venir de données enregistrées sur ton appareil dans un format
          inattendu. Tu peux réessayer, ou effacer tes données locales (réponses, journal, badges) pour repartir de zéro.
        </p>
        <div className="rangee-boutons">
          <button type="button" className="bouton" onClick={() => this.setState({ erreur: false })}>Réessayer</button>
          <button type="button" className="bouton bouton-secondaire" onClick={this.effacer}>Effacer mes données locales</button>
        </div>
      </section>
    )
  }
}
