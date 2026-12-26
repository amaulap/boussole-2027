// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { RawContent } from '../content/parse'
import { parseContent } from '../content/parse'
import { content, contentIssues } from '../content/load'
import { store } from '../state/store'
import Lexique from './Lexique'
import QuestionFlow from './QuestionFlow'

// Contenu FACTICE des fixtures, complété d'un parcours interactif et d'un lexique factices.
vi.mock('../content/load', async () => {
  const { construireContenu } = await import('../content/contexte')
  return construireContenu(await brutInteractif())
})

async function brutInteractif(): Promise<RawContent> {
  const { brutFactice } = await import('../test/contenuFactice')
  const brut = brutFactice()
  const qs = brut.questions as Record<string, any>
  const q = Object.values(qs)[0]
  const src = (brut.sources['sources.json'] as { id: string; type: string }[]).find((s) => s.type !== 'presse')!.id
  const ind = (id: string, valeurs: number[]) => ({
    id, titre: id, unite: '%', serie: valeurs.map((valeur, i) => ({ periode: String(2001 + i), valeur })), source_ids: [src],
    nature: 'fait', note_methodo: 'Note', factice: true,
    comparaisons_ue: [{ pays: 'DE', valeur: 9, periode: '2005', source_id: src }, { pays: 'IT', valeur: 1, periode: '2005', source_id: src }],
  })
  Object.assign(brut.indicateurs, {
    'indicateurs/t_solde.json': ind('t_solde', [-1, -2, -3, -4, -5]),
    'indicateurs/t_depense.json': ind('t_depense', [50, 51, 52, 53, 55]),
    'indicateurs/t_dette.json': ind('t_dette', [3, 4, 5, 6, 7]),
  })
  q.indicateurs = [...q.indicateurs, 't_solde', 't_depense', 't_dette']
  q.contexte = 'Ancien contexte'
  q.parcours = {
    enjeu: 'Un enjeu sur le PIB et la dette, puis encore le PIB.',
    paris: [
      { type: 'curseur', id: 'a', indicateur_id: 't_dette', periode: '2005', enonce: 'Combien ?', min: 0, max: 10, pas: 1, lecon: 'Leçon A.' },
      { type: 'courbe', id: 'b', indicateur_id: 't_solde', enonce: 'Quelle suite ?', cache_apres: '2003', min: 0, max: 10, inverser: true, libelle: 'Déficit', lecon: 'Leçon B.' },
      { type: 'classement', id: 'c', indicateur_id: 't_dette', periode: '2005', enonce: 'Quelle place ?', lecon: 'Leçon C.' },
    ],
    reperes: [{ texte: 'Un repère.', source_ids: [src] }],
    simulateur: {
      type: 'mesures', solde_id: 't_solde', periode: '2005', objectif: 3, deficit_mds: 100, source_ids: [src], limites: 'tout le reste.',
      mesures: ([['m1', 'depense', 20, 20], ['m2', 'recette', 10, 30], ['m3', 'depense', 5, 5], ['m4', 'recette', 20, 20]] as const).map(([mid, type, min, max]) => ({
        id: mid, titre: `Mesure ${mid}`, cadre: `Cadre ${mid}`, type, min, max, horizon: 'par an', public: `Public ${mid}`, revers: `Revers ${mid}`, interet: `Intérêt ${mid}`, source_ids: [src], cartes: mid === 'm1' ? ['c2'] : [],
      })),
    },
    cartes: ['c1'],
    lieux: {
      titre: 'Où ?', intro: 'Touche un lieu.', limites: 'Exemple.', source_ids: [src],
      lieux: [{ id: 'l1', nom: 'Lieu 1', lat: 47, lon: 2, groupes: [{ statut: 'en_service', nombre: 2, details: ['Détail en service'] }, { statut: 'decide', nombre: 1, details: ['Détail projet'] }] }],
    },
    voies: {
      titre: 'Quel chemin ?', intro: 'Choisis.', limites: 'Une étude.', source_ids: [src], criteres: [{ libelle: 'Coût', unite: 'Md€' }],
      options: [{ id: 'v1', titre: 'Voie 1', cadre: 'Cadre v1', valeurs: [10], revers: 'Revers v1', interet: 'Intérêt v1' }, { id: 'v2', titre: 'Voie 2', cadre: 'Cadre v2', valeurs: [20], revers: 'Revers v2', interet: 'Intérêt v2' }],
    },
    debat: q.arguments_pour.map((_: unknown, k: number) => ({ sujet: `Sujet ${k}`, pour: k, accroche_pour: `P${k}`, contre: k, accroche_contre: `C${k}` })),
  }
  const carte = (id: string, angle: string, suite: string[]) => ({ id, angle, question: `Question ${id} ?`, en_bref: `Réponse ${id}.`, points: ['Un point.'], source_ids: [src], suite, factice: true })
  brut.cartes = [carte('c1', 'fonctionnement', ['c2']), carte('c2', 'qui', ['c1'])]
  brut.lexique = [
    { id: 'pib', terme: 'PIB', definition: 'Richesse produite.', pourquoi: 'Comparer.', theme_ids: [q.theme_id], source_ids: [src], factice: true },
    { id: 'dette', terme: 'Dette', variantes: ['dettes'], definition: 'Somme due.', pourquoi: 'Rembourser.', theme_ids: [q.theme_id], source_ids: [src], factice: true },
  ]
  return brut
}

beforeAll(() => {
  globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver
})
beforeEach(() => store.toutEffacer())
afterEach(() => cleanup())

const q = content.questions.find((x) => x.parcours)!
const continuer = () => fireEvent.click(screen.getByRole('button', { name: 'Continuer' }))

describe('parcours interactif', () => {
  it('le contenu de test est valide', () => {
    expect(contentIssues.filter((i) => i.niveau === 'erreur')).toEqual([])
  })

  it('un pari obligatoire, puis la réponse ; aucun nom de candidat ; réponse enregistrée', () => {
    render(<QuestionFlow id={q.id} />)
    const aucunNom = () => { for (const c of content.candidats) expect(document.body.textContent).not.toContain(c.nom) }
    expect(screen.queryByText('Ancien contexte')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Continuer' })).toBeNull()
    expect(screen.queryByText('Leçon A.')).toBeNull()
    fireEvent.change(screen.getByRole('slider'), { target: { value: '4' } })
    fireEvent.click(screen.getByRole('button', { name: 'Je parie' }))
    expect(screen.getByText('Leçon A.')).toBeTruthy()
    expect(store.get().paris[`${q.id}:a`]).toEqual([4])
    expect(store.get().estimations[q.id]).toMatchObject({ valeur_devinee: 4, valeur_reelle: 7 })

    // pari « courbe », au clavier
    const voir = () => screen.getByRole('button', { name: /Voir la vraie courbe|Trace jusqu/ }) as HTMLButtonElement
    expect(voir().disabled).toBe(true)
    for (const an of ['2004', '2005']) fireEvent.change(screen.getByLabelText(new RegExp(`^${an}`)), { target: { value: '2' } })
    fireEvent.click(voir())
    expect(store.get().paris[`${q.id}:b`]).toEqual([2, 2])
    expect(screen.getByRole('img', { name: /2005 : 5/ })).toBeTruthy()

    // pari « classement » : DE 9, FR 7, IT 1 -> la France est deuxième
    expect((screen.getByRole('button', { name: 'Déplace la France' }) as HTMLButtonElement).disabled).toBe(true)
    const france = screen.getByRole('slider', { name: 'Position de la France' })
    expect(france.getAttribute('aria-valuenow')).toBe('3')
    fireEvent.keyDown(france, { key: 'ArrowUp' })
    fireEvent.click(screen.getByRole('button', { name: 'Je la mets là' }))
    expect(screen.getByText('Exactement !')).toBeTruthy()

    continuer()
    expect(screen.getByText('Un repère.')).toBeTruthy()
    continuer()
    const duel = screen.getByText('Sujet 0').closest('section')!
    fireEvent.click(within(duel).getByRole('button', { name: 'Les deux' }))
    for (const a of [...q.arguments_pour, ...q.arguments_contre]) expect(screen.getAllByText(a.texte).length).toBe(1)
    aucunNom()
    continuer()
    expect(screen.getByText('Sujet 0 : les deux')).toBeTruthy()
    fireEvent.click(screen.getByLabelText('Plutôt pour'))
    fireEvent.click(screen.getByLabelText(/Très importante/))
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer ma réponse' }))
    expect(store.get().reponses[q.id]).toEqual({ question_id: q.id, position: 1, importance: 3 })
    expect(screen.queryByText('Avocat du diable')).toBeNull()
    expect(screen.queryByRole('heading', { name: /Proposition/ })).toBeNull()
    aucunNom()
  })

  it('réponse d’avant la nouvelle version : on repart des paris, la réponse est gardée et peut être confirmée', () => {
    store.repondre({ question_id: q.id, position: 1, importance: 3 })
    const { unmount } = render(<QuestionFlow id={q.id} />)
    expect(screen.getByText(/Cette page a changé depuis ta réponse/)).toBeTruthy()
    expect(screen.queryByText('Leçon A.')).toBeNull()
    expect(screen.queryByText('Ta réponse')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Je parie' }))
    continuer(); continuer(); continuer()
    expect(screen.getByText('Ta réponse')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Je garde ma réponse' }))
    expect(store.get().reponses[q.id]).toEqual({ question_id: q.id, position: 1, importance: 3 })
    expect(store.get().journal.length).toBe(1)
    expect(screen.queryByText(/Cette page a changé/)).toBeNull()
    unmount()
    render(<QuestionFlow id={q.id} />)
    expect(screen.getByText('Ta réponse')).toBeTruthy()
  })

  it('mesures : chaque choix montre ses effets ; l’objectif n’est atteint que si les estimations basses suffisent', () => {
    render(<QuestionFlow id={q.id} />)
    fireEvent.click(screen.getByRole('button', { name: 'Je parie' }))
    continuer()
    // déficit 5 % = 100 milliards -> 40 milliards pour revenir à 3 %
    expect(screen.getByRole('heading', { name: /environ 40 milliards/ })).toBeTruthy()
    const choisir = (m: string) => fireEvent.click(screen.getByRole('button', { name: new RegExp(`Mesure ${m}`) }))
    // Les effets se lisent AVANT de choisir, en dépliant la mesure.
    expect(screen.getByText(/Revers m1/).closest('details')?.open).toBe(false)
    choisir('m1')
    expect(screen.getByText(/Revers m1/).closest('details')?.open).toBe(true)
    expect(screen.getByText(/Intérêt m1/)).toBeTruthy()
    choisir('m2')
    expect(screen.getByText(/30 à 50 milliards sur 40/)).toBeTruthy()
    expect(screen.getByText(/seulement si les estimations hautes/)).toBeTruthy()
    choisir('m2')
    choisir('m4')
    expect(screen.getByText(/objectif atteint/)).toBeTruthy()
  })

  it('cartes : on creuse de carte en carte, on revient, et une mesure ouvre les siennes', () => {
    render(<QuestionFlow id={q.id} />)
    fireEvent.click(screen.getByRole('button', { name: 'Je parie' }))
    continuer()
    expect(screen.getByRole('heading', { name: 'Comment ça marche ?' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Question c1/ }))
    expect(screen.getByText('Réponse c1.')).toBeTruthy()
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Question c2/ }))
    expect(screen.getByText('Réponse c2.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Carte précédente/ }))
    expect(screen.getByText('Réponse c1.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByText('Réponse c1.')).toBeNull()
    expect(store.get().cartes_lues).toEqual(['c1', 'c2'])
    const m1 = screen.getByText('Cadre m1').closest('details')!
    m1.open = true
    fireEvent.click(within(m1).getByRole('button', { name: /Question c2/ }))
    expect(screen.getByText('Réponse c2.')).toBeTruthy()
  })

  it('voies : le chemin choisi montre ses valeurs, son revers et son intérêt', () => {
    render(<QuestionFlow id={q.id} />)
    fireEvent.click(screen.getByRole('button', { name: 'Je parie' }))
    continuer()
    fireEvent.click(screen.getByRole('button', { name: 'Voie 1' }))
    expect(screen.getByText('10 Md€')).toBeTruthy()
    // Même unité, même échelle : 10 fait la moitié de la barre la plus longue (20).
    expect((document.querySelector('.voies-barres .reel') as HTMLElement).style.width).toBe('50%')
    expect(screen.getByText('Revers v1')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Voie 2' }))
    expect(screen.getByText('20 Md€')).toBeTruthy()
    expect(screen.queryByText('Revers v1')).toBeNull()
  })

  it('carte des lieux : toucher un lieu montre son détail', () => {
    render(<QuestionFlow id={q.id} />)
    fireEvent.click(screen.getByRole('button', { name: 'Je parie' }))
    continuer()
    fireEvent.click(screen.getByRole('button', { name: 'Lieu 1 : 2 en service, 1 décidé' }))
    expect(document.querySelector('.lieux-detail')?.textContent).toMatch(/Détail en service.*Détail projet/)
  })

  it('lexique : seule la première apparition est cliquable, la fenêtre donne la définition', () => {
    render(<QuestionFlow id={q.id} />)
    const mots = screen.getAllByRole('button', { name: 'PIB' })
    expect(mots).toHaveLength(1)
    fireEvent.click(mots[0])
    expect(screen.getByText('Richesse produite.')).toBeTruthy()
    fireEvent.click(screen.getByText('Compris'))
    expect(screen.queryByText('Richesse produite.')).toBeNull()
  })

  it('page lexique : recherche et questions concernées', () => {
    render(<Lexique />)
    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(screen.getAllByRole('link', { name: q.intitule, hidden: true }).length).toBeGreaterThan(0)
    fireEvent.change(screen.getByLabelText(/Chercher/), { target: { value: 'détte' } })
    expect(screen.getAllByRole('article')).toHaveLength(1)
  })
})

describe('validation du parcours', () => {
  const erreurs = async (modif: (p: any, brut: RawContent) => void) => {
    const brut = await brutInteractif()
    modif((Object.values(brut.questions)[0] as any).parcours, brut)
    return parseContent(brut).issues.filter((i) => i.niveau === 'erreur').map((i) => i.message).join('\n')
  }
  it('refuse un enjeu qui dévoile la réponse', async () => {
    expect(await erreurs((p) => { p.enjeu = 'La dette est de 7 %.' })).toMatch(/dévoile la réponse/)
  })
  it('refuse un débat qui oublie un argument', async () => {
    expect(await erreurs((p) => { p.debat[1].pour = 0 })).toMatch(/chaque argument « pour »/)
  })
  it('refuse une carte inconnue ou qui boucle sur elle-même ; signale les angles oubliés', async () => {
    expect(await erreurs((p) => { p.cartes = ['absente'] })).toMatch(/carte inconnue/)
    expect(await erreurs((_, b) => { (b.cartes as any)[0].suite = ['c1'] })).toMatch(/elle-même/)
    expect(await erreurs((_, b) => { (b.cartes as any)[0].indicateur_ids = ['absent'] })).toMatch(/indicateur inconnu « absent »/)
    const alertes = parseContent(await brutInteractif()).issues.map((i) => i.message)
    expect(alertes).toContain('angle sans carte : Et ailleurs ?')
    expect(alertes).not.toContain('angle sans carte : Comment ça marche ?')
  })
  it('refuse une voie sans valeur pour chaque critère ; signale un chiffre non expliqué', async () => {
    expect(await erreurs((p) => { p.voies.options[0].valeurs = [1, 2] })).toMatch(/une valeur par critère/)
    expect(parseContent(await brutInteractif()).issues.map((i) => i.message)).toContain('mesure « m1 » : ne dit pas d’où vient le chiffre')
  })
  it('refuse un jeu de mesures déséquilibré', async () => {
    expect(await erreurs((p) => { p.simulateur.mesures[0].type = 'recette' })).toMatch(/autant de baisses/)
  })
  it('refuse une définition sans source ou un mot défini deux fois', async () => {
    expect(await erreurs((_, b) => { (b.lexique as any)[0].source_ids = [] })).toMatch(/au moins une source/)
    expect(await erreurs((_, b) => { (b.lexique as any)[0].variantes = ['dette'] })).toMatch(/déjà défini/)
  })
})
