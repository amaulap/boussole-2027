/**
 * Étape « Le débat » : argument et contre-argument face à face, sujet par sujet. L'ordre des sujets et le camp
 * qui parle en premier sont tirés au hasard. Le joueur dit lequel lui parle ; ce choix aide seulement à
 * réfléchir : il n'est pas enregistré et n'entre pas dans le score.
 */
import type { ParcoursInteractif, Question } from '../content/schemas'
import { melanger } from '../util/aleatoire'
import { insecables } from '../util/lexique'
import CarteArgument from './CarteArgument'
import { LiensCartes } from './Creuser'

export type Vote = 'pour' | 'contre' | 'les_deux' | 'aucun'
export type Votes = Record<number, Vote>

const LIBELLES: Record<Vote, string> = { pour: 'Le « pour »', contre: 'Le « contre »', les_deux: 'Les deux', aucun: 'Aucun' }

export default function Debat({ q, parcours, graine, votes, onVote }: {
  q: Question; parcours: ParcoursInteractif; graine: number; votes: Votes; onVote: (duel: number, v: Vote) => void
}) {
  const duels = melanger(parcours.debat.map((d, k) => ({ d, k })), graine)
  return (
    <div className="pile">
      <p className="muet">Deux camps, un sujet à la fois. Ouvre un argument pour lire le détail et ses sources.</p>
      {duels.map(({ d, k }, i) => {
        const camps = melanger(
          [
            { camp: 'pour' as const, accroche: d.accroche_pour, a: q.arguments_pour[d.pour] },
            { camp: 'contre' as const, accroche: d.accroche_contre, a: q.arguments_contre[d.contre] },
          ],
          graine ^ (0x9e3779b9 + k),
        )
        return (
          <section key={k} className="duel" data-ancre={`debat:${k}`} aria-labelledby={`duel-${k}`}>
            <h3 id={`duel-${k}`}><span className="muet">Sujet {i + 1} sur {duels.length} ·</span> {d.sujet}</h3>
            <div className="duel-camps">
              {camps.map((c) => (
                <details key={c.camp} className="duel-camp" data-ancre={`${c.camp}:${c.camp === 'pour' ? d.pour : d.contre}`}>
                  <summary>
                    <span><span className="camp">{c.camp === 'pour' ? 'Pour la mesure' : 'Contre la mesure'}</span>{insecables(c.accroche)}</span>
                  </summary>
                  <CarteArgument argument={c.a} />
                </details>
              ))}
            </div>
            <LiensCartes ids={d.cartes} titre="Pour y voir plus clair" />
            <fieldset className="duel-vote">
              <legend>Qu’est-ce qui te parle le plus ?</legend>
              {[...camps.map((c): Vote => c.camp), 'les_deux' as const, 'aucun' as const].map((v) => (
                <button key={v} type="button" aria-pressed={votes[k] === v} onClick={() => onVote(k, v)}>{LIBELLES[v]}</button>
              ))}
            </fieldset>
          </section>
        )
      })}
    </div>
  )
}

/** Rappel de ce qui a parlé au joueur, au moment de donner son avis. Aucune conclusion n'est tirée à sa place. */
export function BilanDebat({ parcours, votes }: { parcours: ParcoursInteractif; votes: Votes }) {
  if (Object.keys(votes).length === 0) return null
  return (
    <div className="carte" data-prive>
      <h3>Ce qui t’a parlé dans le débat</h3>
      <ul>
        {parcours.debat.map((d, k) => votes[k] && <li key={k}>{insecables(`${d.sujet} : ${LIBELLES[votes[k]].toLowerCase()}`)}</li>)}
      </ul>
      <p className="muet petit">À toi de décider : un seul sujet peut compter plus que tous les autres.</p>
    </div>
  )
}
