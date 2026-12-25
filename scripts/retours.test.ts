import { describe, expect, it } from 'vitest'
import { fiche, lireApi, lireCsv, situer, textesDe } from './retours'

const actuels = [
  ...textesDe('content/questions/q1.json', { arguments_pour: [{ texte: 'La même phrase.' }, { texte: 'Le prix monte de 5 % par an, selon l’Insee.' }] }),
  ...textesDe('content/questions/q2.json', { arguments_pour: [{ texte: 'La même phrase.' }] }),
  ...textesDe('content/cartes.json', [{ id: 'c1', en_bref: 'La même phrase.' }]),
]

describe('situer un retour dans le contenu', () => {
  it('départage une phrase présente à plusieurs endroits', () => {
    expect(situer({ page: 'question/q2', extrait: 'La même phrase.' }, actuels).map((t) => t.fichier)).toEqual(['content/questions/q2.json'])
    expect(situer({ page: 'question/q2', ancre: 'etape:reperes > carte:c1', extrait: 'La même phrase.' }, actuels)[0].chemin).toBe('c1.en_bref')
  })
  it('retrouve quelques mots surlignés malgré les espaces insécables et les apostrophes', () => {
    expect(situer({ page: 'question/q1', extrait: '5\u00a0% par an, selon l\'Insee' }, actuels)[0].chemin).toBe('arguments_pour.1.texte')
  })
  it('retrouve le champ quand l’écran ajoute un libellé', () => {
    expect(situer({ page: 'question/q1', extrait: 'Le revers : Le prix monte de 5 % par an, selon l’Insee.' }, actuels)[0].chemin).toBe('arguments_pour.1.texte')
  })
  it('montre l’ancien et le nouveau texte quand la phrase a changé', () => {
    const anciens = textesDe('content/questions/q1.json', { arguments_pour: [{ texte: 'La même phrase.' }, { texte: 'Le prix monte de 9 % par an.' }] })
    const r = { id: 'x', date: '', reperes: { page: 'question/q1', extrait: 'Le prix monte de 9 % par an.', version: '3.0.0' }, reponses: [['Ton commentaire', 'faux']] as Array<[string, string]> }
    const t = fiche(r, 1, actuels, () => anciens)
    expect(t).toContain('Texte modifié depuis')
    expect(t).toContain('Aujourd’hui : Le prix monte de 5 %')
  })
})

describe('lire les envois', () => {
  const attendu = { page: 'question/q1', extrait: 'Une « phrase », ici' }
  it('CSV : virgules, guillemets et lignes multiples', () => {
    const [r] = lireCsv('Submission ID,Respondent ID,Submitted at,page,extrait,Ton commentaire\r\nab1,zz,2026-12-26,question/q1,"Une « phrase », ici","Deux\nlignes et ""guillemets"""\r\n')
    expect(r).toMatchObject({ id: 'ab1', reperes: attendu, reponses: [['Ton commentaire', 'Deux\nlignes et "guillemets"']] })
  })
  it('API : champs cachés séparés ou groupés', () => {
    const envoi = (responses: unknown[]) => [{ id: 'ab1', isCompleted: true, submittedAt: 'd', responses }]
    const t = { id: 'T', type: 'TEXTAREA', title: 'Ton commentaire' }
    const separes = lireApi({ questions: [t, { id: 'P', type: 'HIDDEN_FIELDS', title: 'page' }, { id: 'E', type: 'HIDDEN_FIELDS', title: 'extrait' }], submissions: envoi([{ questionId: 'T', answer: 'ok' }, { questionId: 'P', answer: attendu.page }, { questionId: 'E', answer: attendu.extrait }]) })
    const groupes = lireApi({ questions: [t, { id: 'H', type: 'HIDDEN_FIELDS', title: '', fields: [{ uuid: 'u1', title: 'page' }] }], submissions: envoi([{ questionId: 'T', answer: 'ok' }, { questionId: 'H', answer: { u1: attendu.page, extrait: attendu.extrait } }]) })
    for (const [r] of [separes, groupes]) expect(r).toMatchObject({ reperes: attendu, reponses: [['Ton commentaire', 'ok']] })
  })
})
