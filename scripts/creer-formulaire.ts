/// <reference types="node" />
/**
 * Crée le formulaire de retours sur Tally, champs cachés compris, puis note son adresse dans .env.
 * À lancer une fois : npm run creer-formulaire (clé TALLY_API_KEY dans .env.local).
 * `--montrer` affiche ce qui serait envoyé, sans rien créer.
 */
import { randomUUID } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { CHAMPS } from '../src/util/formulaire.ts'

export function blocs() {
  const caches = { groupe: randomUUID(), champs: CHAMPS.map((name) => ({ uuid: randomUUID(), name })) }
  const bloc = (type: string, groupType: string, payload: object, groupUuid = randomUUID()) => ({ uuid: randomUUID(), type, groupUuid, groupType, payload })
  /** Rappelle au lecteur la valeur d'un champ caché. */
  const rappel = (nom: string, defaut: string) => {
    const champ = caches.champs.find((c) => c.name === nom)!
    const uuid = randomUUID()
    return {
      html: `<span class="mention" data-uuid="${uuid}">@${nom}</span>`,
      mention: { uuid, defaultValue: defaut, field: { uuid: champ.uuid, type: 'HIDDEN_FIELD', questionType: 'HIDDEN_FIELDS', blockGroupUuid: caches.groupe, title: nom } },
    }
  }
  const extrait = rappel('extrait', 'toute la page')
  const choix = ['Je ne comprends pas', 'C’est faux ou dépassé', 'Ça penche d’un côté', 'J’ai une question', 'Une idée', 'Autre']
  const groupeChoix = randomUUID()
  return [
    bloc('FORM_TITLE', 'TEXT', { title: 'Boussole 2027 : ton commentaire', html: `Ton commentaire sur : « ${extrait.html} »`, mentions: [extrait.mention] }),
    bloc('HIDDEN_FIELDS', 'HIDDEN_FIELDS', { hiddenFields: caches.champs }, caches.groupe),
    bloc('TEXT', 'TEXT', { html: 'Ni nom ni adresse mail ne sont demandés. N’écris rien qui permette de te reconnaître.' }),
    bloc('TITLE', 'QUESTION', { html: 'De quoi s’agit-il ?' }),
    ...choix.map((text, index) => bloc('MULTIPLE_CHOICE_OPTION', 'MULTIPLE_CHOICE', { text, index, isFirst: index === 0, isLast: index === choix.length - 1, isRequired: false }, groupeChoix)),
    bloc('TITLE', 'QUESTION', { html: 'Ton commentaire' }),
    bloc('TEXTAREA', 'TEXTAREA', { isRequired: true, placeholder: 'Écris comme tu parles.' }),
  ]
}

async function principal() {
  const corps = { status: 'PUBLISHED', blocks: blocs(), settings: { language: 'fr' } }
  if (process.argv.includes('--montrer')) return console.log(JSON.stringify(corps, null, 2))
  for (const f of ['.env', '.env.local']) if (existsSync(f)) process.loadEnvFile(f)
  if (!process.env.TALLY_API_KEY) throw new Error('Il manque TALLY_API_KEY dans .env.local.')
  if (process.env.VITE_FORMULAIRE) throw new Error(`Un formulaire est déjà réglé dans .env : ${process.env.VITE_FORMULAIRE}`)
  const rep = await fetch('https://api.tally.so/forms', {
    method: 'POST', body: JSON.stringify(corps), signal: AbortSignal.timeout(20_000),
    headers: { Authorization: `Bearer ${process.env.TALLY_API_KEY}`, 'Content-Type': 'application/json' },
  })
  if (!rep.ok) throw new Error(`Tally répond ${rep.status} : ${await rep.text()}`)
  const { id } = await rep.json() as { id: string }
  const adresse = `https://tally.so/r/${id}`
  writeFileSync('.env', readFileSync('.env', 'utf8').replace(/^VITE_FORMULAIRE=.*$/m, `VITE_FORMULAIRE=${adresse}`))
  console.log(`Formulaire créé : ${adresse} (noté dans .env)`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  principal().catch((e: Error) => { console.error(e.message); process.exitCode = 1 })
}
