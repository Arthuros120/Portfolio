import type { MailData, MailTemplate } from '../../shared/admin/mails'
import type { MailContent } from '../../server/utils/mailDocument'

// The e-mails of the mockup (docs/mockup/v2/boards/Mail*.dc.html), as Arthur would have typed them. The person and the
// company are made up, like on the boards.

/** An e-mail of a board. */
export interface MailFixture { template: MailTemplate, data: MailData }

const firstContact: MailData = {
  language: 'fr',
  subject: 'Chef de projet IT à Nantes, disponible en avril 2027',
  preheader: 'Mon parcours, mes projets et mon CV tiennent sur un site : le voici.',
  paragraphs: [
    'Je vous écris au sujet du poste de chef de projet IT que propose Entreprise A à Nantes : il ressemble de près à ce que je fais aujourd’hui.',
    'Je suis chef de projet IT chez Enedis depuis novembre 2026, après trois ans d’apprentissage comme ingénieur logiciel data et IA. Je serai disponible à partir du 2 avril 2027.',
    'Plutôt qu’un long message : mon site raconte mon parcours comme une traversée, étape par étape.',
  ],
  firstName: 'Camille',
  source: 'sur l’offre publiée par Entreprise A',
  // The boards carry the fullest foot: the one of a freelance mission.
  application: { kind: 'offer', contract: 'freelance', jobTitle: 'chef de projet IT', offerReference: 'CP-IT-2026-12' },
  brief: true,
  cvFile: null,
  objectionToken: 'made-up-token-of-the-tests',
}

export const mailFixtures = {
  MailPremierContact: { template: 'first-contact', data: firstContact },
  MailRelance: {
    template: 'follow-up',
    data: {
      ...firstContact,
      subject: 'Suite à mon message du 8 décembre',
      preheader: 'Un mot pour savoir si le sujet est toujours d’actualité.',
      paragraphs: [
        'Je reviens vers vous après mon message du 8 décembre au sujet du poste de chef de projet IT.',
        'Si le sujet est toujours d’actualité, mon parcours et mon CV sont à un clic. Et si ce n’est pas le bon moment, dites-le-moi simplement : je n’insisterai pas.',
      ],
    },
  },
  MailMerci: {
    template: 'thank-you',
    data: {
      ...firstContact,
      subject: 'Merci pour notre échange',
      preheader: 'Comme convenu, mon CV dans les deux formats.',
      paragraphs: [
        'Merci pour le temps que vous m’avez accordé ce matin.',
        'Comme convenu, voici mon CV dans les deux formats. Je vous écris de nouveau à votre retour, début janvier.',
      ],
      metOn: '2026-12-21',
    },
  },
  MailAnglais: {
    template: 'first-contact',
    data: {
      ...firstContact,
      language: 'en',
      subject: 'IT project manager in Nantes, available in April 2027',
      preheader: 'My path, my projects and my CV fit on one site: here it is.',
      paragraphs: [
        'I am writing about the IT project manager position that Company A offers in Nantes: it is very close to what I do today.',
        'I have been an IT project manager at Enedis since November 2026, after three years as an apprentice software engineer in data and AI. I will be available from 2 April 2027.',
        'Rather than a long message: my site tells my path as a crossing, step by step.',
      ],
      source: 'on the job offer published by Company A',
    },
  },
  MailCandidature: {
    template: 'application',
    data: {
      ...firstContact,
      subject: 'Candidature : chef de projet IT (réf. CP-IT-2026-12)',
      preheader: 'Ma candidature au poste de chef de projet IT, avec mon CV en pièce jointe.',
      paragraphs: [
        'Je vous écris au sujet du poste de chef de projet IT que propose Entreprise A à Nantes : il ressemble de près à ce que je fais aujourd’hui.',
        'Je suis chef de projet chez Enedis depuis novembre 2026 : dans la continuité de mon alternance, je pilote des projets d’applications web internes. Pendant trois ans d’alternance, j’ai piloté MonOrga, une application web interne d’accès à l’organisation et aux contacts de près de 40 000 collaborateurs : recueil et analyse des besoins métier, coordination des contributeurs, tests et recette, suivi jusqu’au déploiement en production.',
        'Formé à Polytech Nantes en informatique, spécialité IDIA (Data & IA), j’ai aussi passé trois mois en immersion à Miami, en anglais, à développer une marketplace de réservation de prestations bien-être.',
        '[Ta motivation pour ce poste et cette entreprise : le paragraphe à écrire à chaque lettre.]',
        'Je serai disponible à partir du 2 avril 2027 et me tiens à votre disposition pour un entretien.',
      ],
      application: { ...firstContact.application, contract: 'cdi' },
      brief: false,
      cvFile: 'site-one-page-fr',
      objectionToken: null,
    },
  },
} satisfies Record<string, MailFixture>

/** The boards that show an e-mail of their own. */
export type MailBoard = keyof typeof mailFixtures

/**
 * Puts the facts of the boards in the content, so that an e-mail and its board hold the same words: they shorten two titles of
 * the path, hide the status and the SIRET, and show the links to the CV, which the site does not offer for now.
 * @param content The content files.
 * @returns The content of the boards.
 */
export function boardContent(content: MailContent): MailContent {
  const titles: Record<string, { fr: string, en: string }> = {
    'enedis-project-manager': { fr: 'Chef de projet IT', en: 'IT project manager' },
    'polytech-nantes': { fr: 'Informatique, spécialité IDIA (Data & IA)', en: 'Computer science, IDIA major (Data & AI)' },
  }
  return {
    ...content,
    cv: { offered: true },
    path: { path: content.path.path.map(step => ({ ...step, title: titles[step.id] ?? step.title })) },
    legal: { ...content.legal, publisher: { ...content.legal.publisher, status: { fr: '[statut]', en: '[status]' }, siret: '[SIRET]' } },
  }
}
