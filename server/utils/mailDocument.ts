import en from '../../i18n/locales/mail.en.json'
import fr from '../../i18n/locales/mail.fr.json'
import { footerFor, MAIL_BOUNDS, objectionPath } from '../../shared/admin/mails'
import type { MailData, MailLanguage, MailTemplate } from '../../shared/admin/mails'
import type { Content } from '../../shared/content/schemas'
import { isCurrent, orderedSteps } from '../../shared/content/steps'
import { CV_FILES, cvPath, mainCv } from '../../shared/cv/files'
import type { CvFile } from '../../shared/cv/files'
import { fill, inLine } from '../../shared/cv/words'
import { SITE_URL } from '../../shared/seo'
import { siteLinkFrom, withoutOrigin } from '../../shared/visitOrigins'

/** The content files an e-mail reads. */
export type MailContent = Pick<Content, 'profile' | 'contact' | 'social' | 'legal' | 'path' | 'skills'> & { cv: Pick<Content['cv'], 'offered'> }

/** The words of the e-mails that Arthur does not type. In files of their own: the public pages never download them. */
const WORDS: Record<MailLanguage, typeof fr> = { fr, en }

/** The tools of the “En bref” block, by their ids in `skills.yaml`, in the order of the mockup. */
const BRIEF_TOOLS = ['typescript', 'nuxt', 'vue', 'postgresql', 'docker']

export interface MailLink { label: string, address: string }

/** One fact of the “En bref” block, with the content file it comes from, which the composer shows. */
export interface MailFact {
  label: string
  value: string
  file: 'path.yaml' | 'skills.yaml'
  /** Whether it starts with a job title, which takes a small letter after a colon; a name keeps its capital. */
  startsWithTitle?: true
}

/** Everything an e-mail says, in its order: the HTML and the text version only lay it out. */
export interface MailDocument {
  language: MailLanguage
  subject: string
  preheader: string
  greeting: string
  /** The offer he answers, on the first line. */
  reference: string | null
  paragraphs: string[]
  brief: { title: string, facts: MailFact[] } | null
  /** The one button, then the link beside it. */
  button: MailLink | null
  cvLink: MailLink | null
  /** The CVs of a thank-you e-mail, one per style. */
  files: (MailLink & { format: string })[]
  signature: { closing: string, name: string, role: string, location: string, links: MailLink[] }
  footer: { paragraphs: string[], links: MailLink[] }
}

/**
 * The three facts of the “En bref” block, read from the content files (Spec 22). A fact the files do not hold is left out.
 * @param content The content files.
 * @param language The language of the e-mail.
 * @returns The facts.
 */
export function briefFacts(content: MailContent, language: MailLanguage): MailFact[] {
  const words = WORDS[language].brief
  const latestFirst = orderedSteps(content.path.path).reverse()
  const job = latestFirst.find(step => step.kind === 'job' && isCurrent(step))
  const studies = latestFirst.find(step => step.kind === 'education' && step.highlight)
  const tools = BRIEF_TOOLS.flatMap(id => content.skills.skills.find(skill => skill.id === id)?.label ?? [])
  return [
    ...(job?.organization && job.place
      ? [{ label: words.today, value: fill(words.job, { title: job.title[language], company: job.organization.name, city: job.place.city }), file: 'path.yaml' as const, startsWithTitle: true as const }]
      : []),
    ...(studies?.organization
      ? [{ label: words.studies, value: `${studies.organization.name}, ${inLine(studies.title[language])}`, file: 'path.yaml' as const }]
      : []),
    { label: words.tools, value: tools.join(', '), file: 'skills.yaml' },
  ]
}

/**
 * Proposes the subjects that name the job; the others are his to write. One that is too long is left out, not cut.
 * @param language The language of the e-mail.
 * @param application The application.
 * @param application.jobTitle Its job.
 * @param application.offerReference The reference of the offer.
 * @returns The subjects, by template.
 */
export function proposedSubjects(language: MailLanguage, { jobTitle: job, offerReference: reference }: { jobTitle: string, offerReference: string | null }): Partial<Record<MailTemplate, string>> {
  const words = WORDS[language].subjects
  const [withReference, plain, followUp] = [reference ? fill(words.applicationWithReference, { job, reference }) : '', fill(words.application, { job }), fill(words['follow-up'], { job })]
  /**
   * Keeps the first subject that fits.
   * @param subjects The subjects, the best first.
   * @returns The subject, or undefined.
   */
  const fitting = (...subjects: string[]) => subjects.find(subject => subject && subject.length <= MAIL_BOUNDS.subject)
  return { 'application': fitting(withReference, plain), 'follow-up': fitting(followUp) }
}

/** How a source starts when it already completes “votre adresse …”: “sur l’offre publiée par…”. */
const PLACE_WORDS = /^(?:sur|dans|via|chez|auprès|par|on|in|at|from|through)\s/i

/**
 * Says where the address was found, whatever way Arthur wrote it on the contact sheet.
 * @param source The source of the address.
 * @param words The words of the foot.
 * @returns The sentence.
 */
function sourceSentence(source: string, words: typeof fr['footer']): string {
  const place = source.trim().replace(/\.$/, '')
  return PLACE_WORDS.test(place)
    ? fill(words.source, { source: place[0]!.toLowerCase() + place.slice(1) })
    : fill(words.sourceNamed, { source: place })
}

/**
 * Writes the foot of an e-mail, by the kind of its application (Spec 22, “Law”).
 * @param template The template: a thank-you e-mail follows a conversation, the others the search for an address.
 * @param data What the e-mail is made from.
 * @param content The content files.
 * @returns The paragraphs and the links.
 */
function footerOf(template: MailTemplate, data: MailData, content: MailContent): MailDocument['footer'] {
  const { language, application, objectionToken, metOn } = data
  const words = WORDS[language].footer
  const { objection, business } = footerFor(application.kind, application.contract)
  const { publisher } = content.legal
  const legal = { label: words.legal, address: `${SITE_URL}${language === 'en' ? '/en/legal-notice' : '/mentions-legales'}` }
  if (!objection) return { paragraphs: [], links: [legal] }
  // An e-mail that must let the person object cannot be made without its link, nor without saying where the address was found.
  if (!objectionToken?.trim()) throw new Error('This e-mail needs an objection token')
  if (template !== 'thank-you' && !data.source.trim()) throw new Error('This e-mail needs the source of the address')
  const date = metOn && new Date(`${metOn}T12:00:00Z`).toLocaleDateString(language === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' })
  const reason = template === 'thank-you'
    ? (date ? fill(words.exchangeOn, { date }) : words.exchange)
    : `${sourceSentence(data.source, words)} ${business ? words.mission : words.application}`
  return {
    paragraphs: [reason, ...(business ? [`${publisher.name} · ${publisher.status[language]} · ${fill(words.siret, { siret: publisher.siret })}`] : [])],
    links: [{ label: words.object, address: `${SITE_URL}${objectionPath(language, objectionToken)}` }, legal],
  }
}

/**
 * Chooses the links of an e-mail: the site and a CV, or the CVs alone after a conversation.
 * @param template The template.
 * @param data What the e-mail is made from.
 * @param data.language Its language.
 * @param data.cvFile The CV attached.
 * @param content The content files.
 * @returns The button, the link beside it and the files.
 */
function linksOf(template: MailTemplate, { language, cvFile }: MailData, content: MailContent): Pick<MailDocument, 'button' | 'cvLink' | 'files'> {
  const words = WORDS[language]
  // While the site offers no CV (Spec 16), its address leads nowhere.
  const { offered } = content.cv
  /**
   * Links to a CV of the site.
   * @param file The CV.
   * @param label The words of the link.
   * @returns The link.
   */
  const cvLink = (file: CvFile, label: string): MailLink => ({ label, address: `${SITE_URL}${cvPath(file)}` })
  if (template === 'thank-you') {
    const files = CV_FILES.filter(file => offered && file.locale === language && file.length === 'one-page')
    return { button: null, cvLink: null, files: files.map(file => ({ ...cvLink(file, words.files[file.style]), format: words.files.format })) }
  }
  return {
    button: { label: words.path, address: siteLinkFrom('email', language === 'en' ? '/en' : '/') },
    cvLink: offered ? cvLink(CV_FILES.find(file => file.id === cvFile) ?? mainCv(language), words.cv) : null,
    files: [],
  }
}

/**
 * Makes an e-mail from its data and the content files.
 * @param template The template.
 * @param data What Arthur typed, and what the application and its contact hold.
 * @param content The content files.
 * @returns What the e-mail says.
 */
export function buildMail(template: MailTemplate, data: MailData, content: MailContent): MailDocument {
  const { language, application } = data
  const words = WORDS[language]
  const { profile, social } = content
  const { jobTitle: job, offerReference: reference } = application
  return {
    language,
    subject: data.subject,
    preheader: data.preheader,
    greeting: fill(template === 'thank-you' ? words.thanks : words.greeting, { name: data.firstName }),
    reference: template === 'application' ? fill(reference ? words.offerWithReference : words.offer, { job, reference: reference ?? '' }) : null,
    paragraphs: [...data.paragraphs, ...(data.cvFile ? [words.attached] : [])],
    brief: data.brief && (template === 'application' || template === 'first-contact') ? { title: words.brief.title, facts: briefFacts(content, language) } : null,
    ...linksOf(template, data, content),
    signature: {
      closing: words.closing,
      name: profile.name,
      role: profile.role[language],
      location: profile.location[language],
      links: [
        { label: new URL(SITE_URL).host, address: siteLinkFrom('email') },
        ...(social.linkedin ? [{ label: 'LinkedIn', address: social.linkedin }] : []),
        ...(social.github ? [{ label: 'GitHub', address: social.github }] : []),
      ],
    },
    footer: footerOf(template, data, content),
  }
}

/**
 * Writes the text version, meant to be read as it is: the same sentences, the addresses in full, without the tag of the site's.
 * @param mail What the e-mail says.
 * @returns The text.
 */
export function mailText(mail: MailDocument): string {
  const { colon } = WORDS[mail.language]
  /**
   * Writes a link on one line.
   * @param link The link.
   * @param link.label Its words.
   * @param link.address Its address.
   * @returns `label: address`.
   */
  const line = ({ label, address }: MailLink) => `${label}${colon}${withoutOrigin(address)}`
  const { signature, footer } = mail
  const actions = [mail.button, mail.cvLink, ...mail.files].filter(link => link !== null).map(line)
  return [
    mail.greeting,
    mail.reference,
    ...mail.paragraphs,
    mail.brief && [mail.brief.title.toUpperCase(), ...mail.brief.facts.map(({ label, value, startsWithTitle }) => `- ${label}${colon}${startsWithTitle ? inLine(value) : value}`)].join('\n'),
    actions.join('\n'),
    [signature.closing, signature.name, `${signature.role}, ${signature.location}`, ...signature.links.map(({ address }) => withoutOrigin(address))].join('\n'),
    ['--', ...footer.paragraphs.map(paragraph => paragraph.replaceAll(' · ', ', ')), ...footer.links.map(line)].join('\n'),
  ].filter(Boolean).join('\n\n')
}
