import { ADRESSE_FORMULAIRE } from '../util/adresseFormulaire'
import { useState } from 'react'
import { STORAGE_KEY, store, useEtat } from '../state/store'
import './pages.css'

/** Télécharge l'état en JSON, entièrement en local (Blob + lien), sans aucune requête réseau. */
function exporter(json: string) {
  if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return false
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `boussole-2027-mes-donnees-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
  return true
}

export default function Parametres() {
  const etat = useEtat()
  const [confirmer, setConfirmer] = useState(false)
  const [message, setMessage] = useState('')

  const nbReponses = Object.keys(etat.reponses).length
  const nbNsp = Object.values(etat.reponses).filter((r) => r.position === null).length
  const nbPoids = Object.keys(etat.poids).length

  const stocke: Array<[string, string]> = [
    ['Réponses', `${nbReponses} (position, importance ; dont ${nbNsp} « je ne sais pas »)`],
    ['Poids des thèmes modifiés', nbPoids === 0 ? 'aucun (poids égaux)' : String(nbPoids)],
    ['Versions de pages lues', String(Object.keys(etat.fiches).length)],
    ['Estimations des mini-jeux', String(Object.keys(etat.estimations).length)],
    ['Entrées du journal de bord', `${etat.journal.length} (date, question, réponse avant / après, déclencheur éventuel)`],
    ['Sources consultées', String(etat.sources_consultees.length)],
    ['Badges', String(etat.badges.length)],
    ['Révélation finale vue', etat.revele ? 'oui' : 'non'],
  ]

  return (
    <section className="page" aria-labelledby="titre-donnees">
      <h1 id="titre-donnees">Mes données</h1>
      <p className="chapo">
        Tout reste sur ton appareil. Pas de compte, pas de serveur, pas de traqueur : l’app n’envoie aucune donnée nulle
        part.
      </p>
      {ADRESSE_FORMULAIRE && (
        <p>
          Le bouton « Commenter » ouvre un formulaire sur un autre site, Tally. Ce que tu y écris part chez Tally quand tu
          l’envoies, avec le passage choisi, son emplacement et la version de l’app. Jamais tes réponses ni tes résultats.
        </p>
      )}

      <h2>Ce qui est stocké</h2>
      <p>
        Dans le stockage local de ce navigateur (<code>localStorage</code>, clé <code>{STORAGE_KEY}</code>) :
      </p>
      <div className="table-defile">
        <table>
          <tbody>
            {stocke.map(([k, v]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="discret">
        Rien d’autre : ni nom, ni adresse e-mail, ni localisation. Effacer les données du site dans ton navigateur
        supprime aussi tout.
      </p>

      <h2>Exporter</h2>
      <p>Télécharge une copie de tes données au format JSON. Le fichier est créé sur ton appareil, sans connexion.</p>
      <div className="actions">
        <button
          type="button"
          className="bouton secondaire"
          onClick={() => {
            const ok = exporter(JSON.stringify(store.get(), null, 2))
            setMessage(ok ? 'Fichier JSON généré.' : 'Export impossible dans ce navigateur.')
          }}
        >
          Exporter mes données (JSON)
        </button>
      </div>

      <h2>Tout effacer</h2>
      <p>Supprime définitivement toutes tes réponses, poids, estimations, journal et badges de cet appareil.</p>
      {!confirmer ? (
        <div className="actions">
          <button
            type="button"
            className="bouton danger"
            onClick={() => {
              setMessage('')
              setConfirmer(true)
            }}
          >
            Tout effacer…
          </button>
        </div>
      ) : (
        <div className="encadre" role="group" aria-labelledby="confirmer-effacer">
          <p id="confirmer-effacer">
            <strong>Confirmer ?</strong> Cette action est irréversible (pense à exporter avant si tu veux garder une copie).
          </p>
          <div className="actions">
            <button
              type="button"
              className="bouton danger"
              autoFocus
              onClick={() => {
                store.toutEffacer()
                setConfirmer(false)
                setMessage('Toutes tes données ont été effacées de cet appareil.')
              }}
            >
              Oui, tout effacer
            </button>
            <button
              type="button"
              className="bouton secondaire"
              onClick={() => {
                setConfirmer(false)
                setMessage('Rien n’a été effacé.')
              }}
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      <p role="status" aria-live="polite" className="statut">
        {message}
      </p>
    </section>
  )
}
