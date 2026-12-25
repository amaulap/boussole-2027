/**
 * Jeu « à toi de choisir » : trouver de quoi ramener le déficit à l'objectif avec de VRAIES mesures chiffrées.
 * Chaque choix montre tout de suite ce qu'il rapporte, qui il touche, son revers et son intérêt.
 * Économies et recettes ont le même gabarit et sont mélangées. Rien n'est enregistré, aucun choix n'est noté.
 */
import { useState } from 'react'
import type { Simulateur } from '../content/schemas'
import { indicateurParId } from '../content/load'
import { melanger } from '../util/aleatoire'
import { formatNombre } from '../util/format'
import { insecables } from '../util/lexique'
import { bilanMesures, effortNecessaire } from '../util/paris'
import { LiensCartes } from './Creuser'
import PoserQuestion from './PoserQuestion'
import SourcesDepliables from './SourcesDepliables'
import TexteLexique from './TexteLexique'

const fourchette = (min: number, max: number) =>
  min === max ? `${formatNombre(min)} milliard${min >= 2 ? 's' : ''}` : `${formatNombre(min)} à ${formatNombre(max)} milliards`

export default function ChoixMesures({ s, graine, sujet }: { s: Simulateur; graine: number; sujet: string }) {
  const [choix, setChoix] = useState<string[]>([])
  const solde = indicateurParId.get(s.solde_id)?.serie.find((p) => p.periode === s.periode)?.valeur
  if (solde === undefined || solde >= 0) return <p className="alerte">Donnée non disponible.</p>
  const cible = effortNecessaire(solde, s)
  const prises = s.mesures.filter((m) => choix.includes(m.id))
  const b = bilanMesures(prises, cible)
  const part = (v: number) => `${Math.min(100, (v / cible) * 100)}%`
  return (
    <section className="carte pile" aria-labelledby="mesures-titre">
      <h3 id="mesures-titre">À toi de choisir : trouve environ {formatNombre(cible)} milliards</h3>
      <p>
        C’est ce qu’il faudrait par an pour passer de {formatNombre(-solde)} % à {formatNombre(s.objectif)} % de déficit. Choisis des
        mesures et regarde ce que chacune entraîne.
      </p>
      <div className="mesures-compteur">
        <div className="jauge" aria-hidden="true">
          <span className="jauge-peut-etre" style={{ width: part(b.max) }} />
          <span className="jauge-niveau" style={{ width: part(b.min) }} />
        </div>
        <p role="status">
          <strong>{prises.length === 0 ? 'Rien de trouvé pour l’instant' : `${fourchette(b.min, b.max)} sur ${formatNombre(cible)}`}</strong>
          {b.etat === 'atteint' && ' · objectif atteint'}
          {b.etat === 'incertain' && ' · atteint seulement si les estimations hautes sont justes'}
        </p>
      </div>
      <ul className="mesures">
        {melanger(s.mesures, graine ^ 0x2545f491).map((m) => {
          const pris = choix.includes(m.id)
          return (
            <li key={m.id} data-ancre={`mesure:${m.id}`} className={pris ? 'mesure prise' : 'mesure'}>
              <button
                type="button" aria-pressed={pris}
                onClick={() => setChoix((c) => (pris ? c.filter((x) => x !== m.id) : [...c, m.id]))}
              >
                <span className="mesure-coche" aria-hidden="true">{pris ? '✓' : '+'}</span>
                <span>
                  <span className="camp">{m.type === 'depense' ? 'Dépenser moins' : 'Prélever plus'}</span>
                  <strong>{insecables(m.titre)}</strong>
                  <span className="mesure-montant">{fourchette(m.min, m.max)} · {m.horizon}</span>
                </span>
              </button>
              {/* Ouvert d'office quand la mesure est choisie ; sinon à déplier, pour que la liste reste courte. */}
              <details className="mesure-cadre" key={pris ? 'pris' : 'libre'} open={pris}>
                <summary>Concrètement, ça change quoi ?</summary>
                <div className="mesure-effets">
                  <p><TexteLexique texte={m.cadre} /></p>
                  <p><strong>Qui est touché :</strong> <TexteLexique texte={m.personnes ?? m.public} /></p>
                  {m.calcul && <p><strong>D’où vient le chiffre :</strong> <TexteLexique texte={m.calcul} /></p>}
                  {m.non_compte && <p><strong>Ce qu’il ne compte pas :</strong> <TexteLexique texte={m.non_compte} /></p>}
                  <p><strong>Le revers :</strong> <TexteLexique texte={m.revers} /></p>
                  <p><strong>L’intérêt :</strong> <TexteLexique texte={m.interet} /></p>
                  <SourcesDepliables ids={m.source_ids} />
                  <LiensCartes ids={m.cartes} titre="Ça te pose question ?" />
                  <PoserQuestion sujet={sujet} mesure={m.id} />
                </div>
              </details>
            </li>
          )
        })}
      </ul>
      {prises.length > 0 && (
        <div className="alerte" data-prive>
          <p><strong>Ton budget touche :</strong></p>
          <ul>{prises.map((m) => <li key={m.id}>{m.public}</li>)}</ul>
        </div>
      )}
      <p className="petit"><strong>À savoir :</strong> <TexteLexique texte={s.limites} /></p>
      <SourcesDepliables ids={s.source_ids} libelle="Sources de l’objectif" />
    </section>
  )
}
