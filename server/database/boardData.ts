import type { applicationContacts, applicationEvents, applications, auditLog, contacts, letterBlocks, letters, mails, passkeys, sessions, suppressions } from './schema.ts'

// The made-up data of the mockup's boards, on their date (Monday 21 December 2026): the private area seeded with it shows
// what the boards show. Used by the seed command, the tests and the comparison with the mockup. Never a real contact,
// company or address here: this file is public.

/**
 * An identifier that stays the same from one seed to the next, so that a test can open a sheet by its address.
 * @param family One digit per table.
 * @param rank The row's rank in its table.
 * @returns A UUID.
 */
const fixedId = (family: number, rank: number) => `${family}0000000-0000-4000-8000-${String(rank).padStart(12, '0')}`

/**
 * A moment of the boards, in Paris winter time.
 * @param day The day, as YYYY-MM-DD.
 * @param time The time, as HH:MM.
 * @returns The moment.
 */
const at = (day: string, time = '09:00') => new Date(`${day}T${time}:00+01:00`)

/**
 * The identifier of a contact.
 * @param rank The contact's rank, from 1.
 * @returns A UUID.
 */
export const contactId = (rank: number) => fixedId(1, rank)

/**
 * The identifier of an application.
 * @param rank The application's rank, from 1.
 * @returns A UUID.
 */
export const applicationId = (rank: number) => fixedId(2, rank)

/** The day the boards show. */
export const BOARD_NOW = at('2026-12-21', '09:30')

const MAC = 'Safari sur Mac'
const IPHONE = 'Safari sur iPhone'

/** What a contact row of the lists below holds, in order: first and last name, company, letter, role. */
type Person = [firstName: string, lastName: string, company: string, letter: string, role: string]

/** The seven people of the board, then ten more for its count of seventeen. */
const PEOPLE: Person[] = [
  ['Camille', 'Martin', 'Entreprise A', 'a', 'Responsable recrutement'],
  ['Sacha', 'Bernard', 'Entreprise B', 'b', 'Directeur technique'],
  ['Alex', 'Dubois', 'Cabinet C', 'c', 'Consultante en recrutement'],
  ['Charlie', 'Petit', 'Entreprise D', 'd', 'Responsable d’équipe'],
  ['Dominique', 'Leroy', 'Agence E', 'e', 'Chargée de recrutement'],
  ['Morgan', 'Roux', 'Entreprise F', 'f', 'Dirigeant'],
  ['Claude', 'Garnier', 'Entreprise G', 'g', 'Responsable informatique'],
  ['Lou', 'Faure', 'Entreprise H', 'h', 'Responsable recrutement'],
  ['Eden', 'Blanc', 'Entreprise H', 'h', 'Responsable d’équipe'],
  ['Noa', 'Girard', 'Entreprise I', 'i', 'Directrice technique'],
  ['Andrea', 'Bonnet', 'Entreprise J', 'j', 'Responsable recrutement'],
  ['Maxence', 'Lambert', 'Entreprise J', 'j', 'Chef de service'],
  ['Ariel', 'Fontaine', 'Entreprise J', 'j', 'Chargée de recrutement'],
  ['Robin', 'Chevalier', 'Entreprise K', 'k', 'Dirigeante'],
  ['Swann', 'Muller', 'Entreprise K', 'k', 'Responsable d’équipe'],
  ['Yaël', 'Lefort', 'Entreprise L', 'l', 'Responsable recrutement'],
  ['Jules', 'Marchand', 'Entreprise M', 'm', 'Directeur technique'],
]

/** The day of the last exchange with each of the first seven people. */
const LAST_CONTACTS = ['2026-12-08', null, '2026-12-13', '2026-12-16', '2026-12-18', null, '2026-12-02']

/**
 * Turns a name into the left part of an address.
 * @param name The name.
 * @returns The name in lower case, without accents.
 */
const plain = (name: string) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** The contacts. */
export const boardContacts: (typeof contacts.$inferInsert)[] = PEOPLE.map(([firstName, lastName, company, letter, role], index) => ({
  id: contactId(index + 1),
  firstName,
  lastName,
  email: `${plain(firstName)}.${plain(lastName)}@${plain(company.split(' ')[0]!)}-${letter}.example`,
  company,
  role,
  language: company === 'Agence E' ? 'en' : 'fr',
  source: index === 0
    ? 'Offre « Chef de projet IT » publiée sur le site d’Entreprise A, vue le 08/12/2026'
    : `Page « Recrutement » du site de ${company}`,
  notes: index === 0 ? 'Poste à Nantes, équipe de six personnes. Recrutement prévu au printemps.' : null,
  createdAt: at('2026-12-08', '09:03'),
  updatedAt: at('2026-12-08', '09:03'),
  lastContactAt: LAST_CONTACTS[index] ? at(LAST_CONTACTS[index]) : null,
}))

/** The applications: the seven of the board, then seven more for its counts by status. */
export const boardApplications: (typeof applications.$inferInsert)[] = [
  {
    jobTitle: 'Chef de projet IT', company: 'Entreprise A', place: 'Nantes', contract: 'cdi', kind: 'offer',
    offerReference: 'CP-IT-2026-12', offerUrl: 'https://entreprise-a.example/carrieres/chef-de-projet-it', offerSource: 'Sur le site d’Entreprise A',
    offerText: 'Entreprise A cherche un chef de projet IT à Nantes. Texte inventé pour la maquette.',
    status: 'sent', sentVia: 'site-mail', sentAt: at('2026-12-08', '09:12'), cvFile: 'site-one-page-fr', cvBuiltOn: '2026-12-07',
    nextAction: 'Relancer', nextActionAt: at('2026-12-15'), notes: 'Équipe de six personnes. Recrutement prévu au printemps.', createdAt: at('2026-12-08', '09:03'),
  },
  {
    jobTitle: 'Développeur full-stack', company: 'Entreprise B', place: 'Nantes', contract: 'cdi', status: 'sent', sentVia: 'form',
    sentAt: at('2026-12-12'), nextAction: 'Relancer', nextActionAt: at('2026-12-19'), createdAt: at('2026-12-11'),
  },
  {
    jobTitle: 'Chef de projet applicatif', company: 'Cabinet C', place: 'Rennes', contract: 'cdi', status: 'sent', sentVia: 'site-mail',
    sentAt: at('2026-12-06'), nextAction: 'Dernière relance', nextActionAt: at('2026-12-20'), createdAt: at('2026-12-05'),
  },
  {
    jobTitle: 'Chef de projet digital', company: 'Entreprise D', place: 'télétravail', contract: 'cdi', status: 'answered', sentVia: 'site-mail',
    sentAt: at('2026-12-16'), nextAction: 'Proposer un créneau', createdAt: at('2026-12-15'),
  },
  {
    jobTitle: 'Ingénieur logiciel', company: 'Agence E', place: 'Nantes', contract: 'freelance', kind: 'spontaneous', status: 'interview', sentVia: 'linkedin',
    sentAt: at('2026-12-10'), nextAction: 'Visio', nextActionAt: at('2027-01-06', '10:00'), createdAt: at('2026-12-09'),
  },
  {
    jobTitle: 'Product owner', company: 'Entreprise F', place: 'Nantes', contract: 'cdi', status: 'to-prepare',
    nextAction: 'Écrire la lettre', createdAt: at('2026-12-19'),
  },
  {
    jobTitle: 'Responsable d’applications', company: 'Entreprise G', place: 'Angers', contract: 'cdi', status: 'closed', outcome: 'no-answer', sentVia: 'form',
    sentAt: at('2026-11-25'), createdAt: at('2026-11-24'),
  },
  { jobTitle: 'Chef de projet web', company: 'Entreprise H', place: 'Nantes', contract: 'cdi', status: 'to-prepare', createdAt: at('2026-12-20') },
  { jobTitle: 'Développeur Nuxt', company: 'Entreprise I', place: 'Rennes', contract: 'cdd', status: 'to-prepare', createdAt: at('2026-12-20') },
  // Sent on the day of the boards: they count in its two e-mails out of twenty, and are not to follow up yet.
  {
    jobTitle: 'Chef de projet technique', company: 'Entreprise J', place: 'Nantes', contract: 'cdi', status: 'sent', sentVia: 'site-mail',
    sentAt: at('2026-12-21', '09:10'), createdAt: at('2026-12-20'),
  },
  {
    jobTitle: 'Développeur TypeScript', company: 'Entreprise K', place: 'télétravail', contract: 'cdi', status: 'sent', sentVia: 'site-mail',
    sentAt: at('2026-12-21', '09:15'), createdAt: at('2026-12-20'),
  },
  {
    jobTitle: 'Chef de projet data', company: 'Entreprise L', place: 'Nantes', contract: 'cdi', status: 'closed', outcome: 'refused', sentVia: 'form',
    sentAt: at('2026-11-20'), createdAt: at('2026-11-19'),
  },
  {
    jobTitle: 'Analyste développeur', company: 'Entreprise M', place: 'Vannes', contract: 'interim', status: 'closed', outcome: 'declined', sentVia: 'linkedin',
    sentAt: at('2026-11-18'), createdAt: at('2026-11-17'),
  },
  {
    jobTitle: 'Intégrateur web', company: 'Entreprise N', place: 'Nantes', contract: 'cdd', status: 'closed', outcome: 'withdrawn',
    createdAt: at('2026-11-15'),
  },
].map((application, index) => ({ ...application, id: applicationId(index + 1), updatedAt: application.createdAt }) as typeof applications.$inferInsert)

/** Who belongs to which application, by company; nobody is the main contact at Entreprise G, as on the board. */
export const boardApplicationContacts: (typeof applicationContacts.$inferInsert)[] = boardApplications.flatMap(application =>
  boardContacts
    .filter(contact => contact.company === application.company)
    .map((contact, index) => ({ applicationId: application.id!, contactId: contact.id!, isMain: index === 0 && contact.company !== 'Entreprise G' })),
)

/** What a mail row of the list below holds, in order: application, contact, template, day, time, subject. */
type Message = [application: number, contact: number, template: typeof mails.$inferInsert['template'], day: string, time: string, subject: string]

const MESSAGES: Message[] = [
  [1, 1, 'first-contact', '2026-12-08', '09:12', 'Chef de projet IT à Nantes, disponible en avril 2027'],
  [3, 3, 'application', '2026-12-06', '09:00', 'Candidature : chef de projet applicatif'],
  [3, 3, 'follow-up', '2026-12-13', '09:00', 'Ma candidature de chef de projet applicatif'],
  [4, 4, 'first-contact', '2026-12-16', '09:00', 'Chef de projet digital, disponible en avril 2027'],
  [5, 5, 'thank-you', '2026-12-18', '09:00', 'Thank you for our call'],
  [7, 7, 'follow-up', '2026-12-02', '09:00', 'Ma candidature de responsable d’applications'],
  [10, 11, 'application', '2026-12-21', '09:10', 'Candidature : chef de projet technique'],
  [11, 14, 'application', '2026-12-21', '09:15', 'Candidature : développeur TypeScript'],
]

/** The e-mails, all sent. */
export const boardMails: (typeof mails.$inferInsert)[] = MESSAGES.map(([application, contact, template, day, time, subject], index) => ({
  id: fixedId(3, index + 1),
  applicationId: applicationId(application),
  contactId: contactId(contact),
  template,
  language: application === 5 ? 'en' : 'fr',
  subject,
  html: '<p>E-mail inventé pour la maquette.</p>',
  text: 'E-mail inventé pour la maquette.',
  cvFile: template === 'application' || template === 'first-contact' ? 'site-one-page-fr' : null,
  state: 'sent',
  createdAt: at(day, time),
  sentAt: at(day, time),
}))

const CLOSING = 'Je vous prie d’agréer, Madame, Monsieur, l’expression de mes salutations distinguées.'
const AVAILABILITY = 'Je serai disponible à partir du 2 avril 2027 et me tiens à votre disposition pour un entretien.'
const PATH = 'Je suis chef de projet chez Enedis depuis novembre 2026 : dans la continuité de mon alternance, je pilote des projets d’applications web internes. Pendant trois ans d’alternance, j’ai piloté MonOrga, une application web interne d’accès à l’organisation et aux contacts de près de 40 000 collaborateurs : recueil et analyse des besoins métier, coordination des contributeurs, tests et recette, suivi jusqu’au déploiement en production.\n\nFormé à Polytech Nantes en informatique, spécialité IDIA (Data & IA), j’ai aussi passé trois mois en immersion à Miami, en anglais, à développer une marketplace de réservation de prestations bien-être.'

/** The three letters: four paragraphs each, one per part, an empty one when it is not written. */
export const boardLetters: (typeof letters.$inferInsert)[] = [
  {
    id: fixedId(4, 1), applicationId: applicationId(1), contactId: contactId(1), recipient: ['Camille Martin', 'Responsable recrutement', 'Entreprise A', 'Nantes'],
    language: 'fr', style: 'site', placeAndDate: '', subject: 'Candidature au poste de chef de projet IT', greeting: 'Madame, Monsieur,',
    paragraphs: ['Je vous écris au sujet du poste de chef de projet IT que propose Entreprise A à Nantes : il ressemble de près à ce que je fais aujourd’hui.', PATH, '', AVAILABILITY],
    closing: CLOSING, state: 'draft', createdAt: at('2026-12-21', '09:15'), updatedAt: at('2026-12-21', '09:20'),
  },
  {
    id: fixedId(4, 2), applicationId: applicationId(4), contactId: contactId(4), recipient: ['Charlie Petit', 'Responsable d’équipe', 'Entreprise D'],
    language: 'fr', style: 'plain', placeAndDate: 'Nantes, le 19 décembre 2026', subject: 'Candidature au poste de chef de projet digital', greeting: 'Madame, Monsieur,',
    paragraphs: ['Je vous écris au sujet du poste de chef de projet digital que propose Entreprise D.', PATH, 'Motivation inventée pour la maquette.', AVAILABILITY], closing: CLOSING, state: 'exported', createdAt: at('2026-12-19'), updatedAt: at('2026-12-19'), exportedAt: at('2026-12-19'),
  },
  {
    id: fixedId(4, 3), applicationId: applicationId(5), contactId: contactId(5), recipient: ['Dominique Leroy', 'Agence E', 'Nantes'],
    language: 'en', style: 'site', placeAndDate: 'Nantes, 17 December 2026', subject: 'Application for the position of IT project manager', greeting: 'Dear Hiring Manager,',
    paragraphs: ['I am writing about the IT project manager position that Agence E offers.', 'I have been a project manager at Enedis since November 2026.', 'A motivation made up for the mockup.', 'I will be available from 2 April 2027 and would be glad to meet you for an interview.'], closing: 'Yours sincerely,', state: 'sent',
    createdAt: at('2026-12-17'), updatedAt: at('2026-12-17'), exportedAt: at('2026-12-17'), sentAt: at('2026-12-17'),
  },
]

/** The eight base paragraphs: three defaults in French, as on the board (the motivation has none). */
export const boardLetterBlocks: (typeof letterBlocks.$inferInsert)[] = [
  { language: 'fr', part: 'opening', label: 'Réponse à une offre', text: 'Je vous écris au sujet du poste de [poste] que propose [entreprise].', isDefault: true },
  { language: 'fr', part: 'path', label: 'Chef de projet', text: PATH, isDefault: true },
  { language: 'fr', part: 'closing', label: 'Disponibilité', text: AVAILABILITY, isDefault: true },
  { language: 'fr', part: 'opening', label: 'Candidature spontanée', text: 'Je vous écris pour vous proposer ma candidature au poste de [poste] chez [entreprise].' },
  { language: 'fr', part: 'path', label: 'Études', text: 'Formé à Polytech Nantes en informatique, spécialité IDIA (Data & IA).' },
  { language: 'en', part: 'opening', label: 'Answer to an offer', text: 'I am writing about the [poste] position that [entreprise] offers.', isDefault: true },
  { language: 'en', part: 'path', label: 'Project manager', text: 'I have been a project manager at Enedis since November 2026.', isDefault: true },
  { language: 'en', part: 'closing', label: 'Availability', text: 'I will be available from 2 April 2027 and would be glad to meet you for an interview.', isDefault: true },
]

/** The trail of the applications that the boards open or count on. */
export const boardEvents: (typeof applicationEvents.$inferInsert)[] = [
  ...boardApplications.map(({ id, createdAt }) => ({ applicationId: id!, type: 'created' as const, happensAt: createdAt as Date })),
  // The mails record their own sending below.
  ...boardApplications.filter(({ sentAt, sentVia }) => sentAt && sentVia !== 'site-mail')
    .map(({ id, sentAt }) => ({ applicationId: id!, type: 'sent' as const, happensAt: sentAt as Date })),
  ...boardMails.filter(({ template }) => template !== 'thank-you').map(({ id, applicationId, contactId, template, sentAt }) => ({
    applicationId, contactId, mailId: id!, type: template === 'follow-up' ? 'follow-up' as const : 'sent' as const, happensAt: sentAt as Date,
  })),
  { applicationId: applicationId(4), contactId: contactId(4), type: 'answered', happensAt: at('2026-12-19') },
  { applicationId: applicationId(5), contactId: contactId(5), type: 'interview', interviewFormat: 'video', happensAt: at('2027-01-06', '10:00'), note: 'Avec Dominique Leroy.' },
]

/**
 * The two passkeys. Their public keys are not real: nobody signs in with them. Their ids must still read as base64url: the
 * browser decodes those already saved before it creates a new one.
 */
export const boardPasskeys: (typeof passkeys.$inferInsert)[] = [
  { id: fixedId(5, 1), credentialId: 'board-mac-book', publicKey: 'board', backedUp: true, deviceType: 'multiDevice', transports: ['internal'], label: 'MacBook d’Arthur', createdAt: at('2026-12-21', '08:00'), lastUsedAt: at('2026-12-21', '09:02') },
  { id: fixedId(5, 2), credentialId: 'board-iphone', publicKey: 'board', backedUp: true, deviceType: 'multiDevice', transports: ['internal'], label: 'iPhone d’Arthur', createdAt: at('2026-12-21', '08:05'), lastUsedAt: at('2026-12-20', '18:01') },
]

/** The two sessions. Their ids are not sealed in any cookie. */
export const boardSessions: (typeof sessions.$inferInsert)[] = [
  { id: 'board-mac', passkeyId: fixedId(5, 1), browser: MAC, ipHash: 'board', createdAt: at('2026-12-21', '09:02'), lastSeenAt: at('2026-12-21', '09:30'), freshAt: at('2026-12-21', '09:02'), expiresAt: at('2026-12-21', '21:02') },
  { id: 'board-iphone', passkeyId: fixedId(5, 2), browser: IPHONE, ipHash: 'board', createdAt: at('2026-12-20', '18:01'), lastSeenAt: at('2026-12-20', '18:03'), freshAt: at('2026-12-20', '18:01'), expiresAt: at('2026-12-21', '06:01') },
]

/** The one address that objected. */
export const boardSuppressions: (typeof suppressions.$inferInsert)[] = [{ emailHash: 'board', createdAt: at('2026-12-01') }]

/** The last entries of the audit log, oldest first. */
export const boardAuditLog: (typeof auditLog.$inferInsert)[] = [
  { action: 'passkey.added', target: 'iPhone d’Arthur', result: 'ok', browser: MAC, createdAt: at('2026-12-18', '20:15') },
  { action: 'session.opened', result: 'ok', browser: IPHONE, createdAt: at('2026-12-20', '18:01') },
  { action: 'contact.exported', result: 'ok', browser: IPHONE, createdAt: at('2026-12-20', '18:03') },
  { action: 'session.opened', result: 'refused', browser: null, createdAt: at('2026-12-20', '22:41') },
  { action: 'session.opened', result: 'ok', browser: MAC, createdAt: at('2026-12-21', '09:02') },
  { action: 'mail.sent', target: 'c…@entreprise-a.example', result: 'ok', browser: MAC, createdAt: at('2026-12-21', '09:12') },
]
