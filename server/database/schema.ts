import { sql } from 'drizzle-orm'
import type { SQL } from 'drizzle-orm'
import { bigint, boolean, check, date, index, integer, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import type { AnyPgColumn } from 'drizzle-orm/pg-core'
// Relative and with their extension: the migration and seed commands run these files with Node alone, without Nuxt.
import {
  APPLICATION_KINDS, APPLICATION_OUTCOMES, APPLICATION_STATUSES, AUDIT_RESULTS, CONTRACTS, DOCUMENT_STYLES, EVENT_TYPES,
  INTERVIEW_FORMATS, LANGUAGES, LETTER_PARTS, LETTER_STATES, MAIL_STATES, MAIL_TEMPLATES, SENDING_WAYS,
} from '../../shared/admin/vocabulary.ts'

// The tables of the private area (Specs 21, 26 and 28). What must never happen is refused here, by the database, and not
// only by the code that writes to it: a mail without an application, a letter that outlives its contact. Two rules need
// triggers, which Drizzle does not describe: migrations/0001_triggers.sql.

/**
 * A moment, stored with its time zone.
 * @param name The column's name.
 * @returns The column.
 */
const moment = (name: string) => timestamp(name, { withTimezone: true })

/**
 * The moment a row was created, set by the database.
 * @returns The column.
 */
const createdAt = () => moment('created_at').notNull().defaultNow()

/**
 * The moment a row last changed, set by the database at creation and by Drizzle at each update.
 * @returns The column.
 */
const updatedAt = () => moment('updated_at').notNull().defaultNow().$onUpdate(() => new Date())

/**
 * Condition of a column limited to a fixed list. A text column and a check, rather than a PostgreSQL enumeration: a value
 * can then be removed by a plain migration.
 * @param column The column.
 * @param values The values allowed.
 * @returns The SQL condition; an empty column passes it.
 */
const oneOf = (column: AnyPgColumn, values: readonly string[]): SQL =>
  sql`${column} in (${sql.raw(values.map(value => `'${value}'`).join(', '))})`

/**
 * Condition of a text with a maximum length: the bounds of Spec 28 hold even for a write that skips the routes.
 * @param column The column.
 * @param length The most characters allowed.
 * @returns The SQL condition.
 */
const atMost = (column: AnyPgColumn, length: number): SQL => sql`char_length(${column}) <= ${sql.raw(String(length))}`

/** The passkeys of Arthur, the only account (Spec 21). */
export const passkeys = pgTable('passkeys', {
  id: uuid('id').primaryKey().defaultRandom(),
  credentialId: text('credential_id').notNull().unique(),
  publicKey: text('public_key').notNull(),
  counter: bigint('counter', { mode: 'number' }).notNull().default(0),
  backedUp: boolean('backed_up').notNull(),
  deviceType: text('device_type').notNull(),
  transports: text('transports').array().notNull().default([]),
  label: text('label').notNull(),
  createdAt: createdAt(),
  lastUsedAt: moment('last_used_at'),
})

/** The setup tokens already used, by their hash: a token registers one passkey (Spec 21, flow 1). */
export const setupTokens = pgTable('setup_tokens', {
  hash: text('hash').primaryKey(),
  usedAt: moment('used_at').notNull().defaultNow(),
})

/** The random challenges of the sign-in attempts, deleted when they are read. */
export const authChallenges = pgTable('auth_challenges', {
  attemptId: text('attempt_id').primaryKey(),
  challenge: text('challenge').notNull(),
  createdAt: createdAt(),
}, table => [index('auth_challenges_created_at_index').on(table.createdAt)])

/**
 * The password and its key of codes, the second way to sign in (Spec 21, “Password and code”): one row at most. Encrypted
 * with a key made from the secret of the site, which is not here.
 */
export const passwordSignIns = pgTable('password_sign_ins', {
  // New at each change: after a restore, it tells a former password from the present one.
  id: uuid('id').primaryKey().defaultRandom(),
  sealed: text('sealed').notNull(),
  // The period of the last code used, so that a code serves once.
  lastStep: bigint('last_step', { mode: 'number' }).notNull().default(0),
  // In a row, after the right password.
  wrongCodes: integer('wrong_codes').notNull().default(0),
  createdAt: createdAt(),
  lastUsedAt: moment('last_used_at'),
}, () => [uniqueIndex('password_sign_ins_one_row').on(sql`(true)`)])

/**
 * The open sessions. Removing a passkey ends the sessions it opened. Without a passkey, the session was opened by the
 * password and its code.
 */
export const sessions = pgTable('sessions', {
  id: text('id').primaryKey(),
  passkeyId: uuid('passkey_id').references(() => passkeys.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
  expiresAt: moment('expires_at').notNull(),
  lastSeenAt: moment('last_seen_at').notNull().defaultNow(),
  freshAt: moment('fresh_at').notNull().defaultNow(),
  browser: text('browser').notNull(),
  ipHash: text('ip_hash').notNull(),
  revokedAt: moment('revoked_at'),
}, table => [index('sessions_passkey_id_index').on(table.passkeyId)])

/** The people Arthur writes to: professional data only. */
export const contacts = pgTable('contacts', {
  id: uuid('id').primaryKey().defaultRandom(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  email: text('email').notNull(),
  company: text('company').notNull(),
  role: text('role'),
  language: text('language', { enum: LANGUAGES }).notNull().default('fr'),
  // Printed in the first mail of a spontaneous application (Spec 22, “Law”), hence mandatory.
  source: text('source').notNull(),
  notes: text('notes'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  lastContactAt: moment('last_contact_at'),
  objectionTokenHash: text('objection_token_hash').unique(),
}, table => [
  uniqueIndex('contacts_email_index').on(sql`lower(${table.email})`),
  check('contacts_email_lower_case', sql`${table.email} = lower(${table.email})`),
  check('contacts_language', oneOf(table.language, LANGUAGES)),
  check('contacts_source_given', sql`btrim(${table.source}) <> ''`),
])

/** The applications, the central object of the area (Spec 28). */
export const applications = pgTable('applications', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobTitle: text('job_title').notNull(),
  company: text('company').notNull(),
  place: text('place'),
  contract: text('contract', { enum: CONTRACTS }),
  kind: text('kind', { enum: APPLICATION_KINDS }).notNull().default('offer'),
  offerReference: text('offer_reference'),
  offerUrl: text('offer_url'),
  offerSource: text('offer_source'),
  offerText: text('offer_text'),
  status: text('status', { enum: APPLICATION_STATUSES }).notNull().default('to-prepare'),
  outcome: text('outcome', { enum: APPLICATION_OUTCOMES }),
  sentVia: text('sent_via', { enum: SENDING_WAYS }),
  sentAt: moment('sent_at'),
  // Which CV left, not the file: the CVs change with each release (Spec 28).
  cvFile: text('cv_file'),
  cvBuiltOn: date('cv_built_on'),
  nextAction: text('next_action'),
  nextActionAt: moment('next_action_at'),
  notes: text('notes'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, table => [
  index('applications_status_next_action_at_index').on(table.status, table.nextActionAt),
  index('applications_sent_at_index').on(table.sentAt),
  check('applications_contract', oneOf(table.contract, CONTRACTS)),
  check('applications_kind', oneOf(table.kind, APPLICATION_KINDS)),
  check('applications_status', oneOf(table.status, APPLICATION_STATUSES)),
  check('applications_outcome', oneOf(table.outcome, APPLICATION_OUTCOMES)),
  check('applications_outcome_when_closed', sql`(${table.status} = 'closed') = (${table.outcome} is not null)`),
  check('applications_sent_via', oneOf(table.sentVia, SENDING_WAYS)),
  // Shown as a link: no other scheme can be stored (Spec 28).
  check('applications_offer_url_scheme', sql`${table.offerUrl} ~* '^https?://'`),
  check('applications_job_title_length', atMost(table.jobTitle, 120)),
  check('applications_company_length', atMost(table.company, 120)),
  check('applications_offer_url_length', atMost(table.offerUrl, 500)),
  check('applications_offer_text_length', atMost(table.offerText, 20_000)),
  check('applications_next_action_length', atMost(table.nextAction, 140)),
  check('applications_notes_length', atMost(table.notes, 5_000)),
])

/** The people of an application, one of them the main one. */
export const applicationContacts = pgTable('application_contacts', {
  applicationId: uuid('application_id').notNull().references(() => applications.id, { onDelete: 'cascade' }),
  contactId: uuid('contact_id').notNull().references(() => contacts.id, { onDelete: 'cascade' }),
  isMain: boolean('is_main').notNull().default(false),
}, table => [
  primaryKey({ columns: [table.applicationId, table.contactId] }),
  index('application_contacts_contact_id_index').on(table.contactId),
  uniqueIndex('application_contacts_one_main_index').on(table.applicationId).where(sql`${table.isMain}`),
])

/** The e-mails: what Arthur types, then the text as it was sent. */
export const mails = pgTable('mails', {
  id: uuid('id').primaryKey().defaultRandom(),
  applicationId: uuid('application_id').notNull().references(() => applications.id, { onDelete: 'cascade' }),
  contactId: uuid('contact_id').notNull().references(() => contacts.id, { onDelete: 'cascade' }),
  template: text('template', { enum: MAIL_TEMPLATES }).notNull(),
  language: text('language', { enum: LANGUAGES }).notNull(),
  subject: text('subject').notNull(),
  preheader: text('preheader').notNull().default(''),
  message: text('message').notNull().default(''),
  brief: boolean('brief').notNull().default(true),
  // The day of the conversation he gives thanks for.
  metOn: date('met_on'),
  // Written when it is sent, empty before.
  html: text('html').notNull().default(''),
  text: text('text').notNull().default(''),
  cvFile: text('cv_file'),
  state: text('state', { enum: MAIL_STATES }).notNull().default('draft'),
  providerMessageId: text('provider_message_id'),
  createdAt: createdAt(),
  // When the last send began: a send without an answer counts in the daily cap too.
  attemptedAt: moment('attempted_at'),
  sentAt: moment('sent_at'),
  error: text('error'),
}, table => [
  index('mails_contact_id_created_at_index').on(table.contactId, table.createdAt),
  index('mails_application_id_index').on(table.applicationId),
  check('mails_template', oneOf(table.template, MAIL_TEMPLATES)),
  check('mails_language', oneOf(table.language, LANGUAGES)),
  check('mails_state', oneOf(table.state, MAIL_STATES)),
  check('mails_sent_at_when_sent', sql`(${table.state} = 'sent') = (${table.sentAt} is not null)`),
  check('mails_attempted_at_when_sending', sql`${table.state} <> 'sending' or ${table.attemptedAt} is not null`),
  check('mails_message_length', atMost(table.message, 5_000)),
])

/** The cover letters (Spec 26): text only, one at most per application. */
export const letters = pgTable('letters', {
  id: uuid('id').primaryKey().defaultRandom(),
  applicationId: uuid('application_id').notNull().unique().references(() => applications.id, { onDelete: 'cascade' }),
  contactId: uuid('contact_id').references(() => contacts.id, { onDelete: 'cascade' }),
  recipient: text('recipient').array().notNull().default([]),
  language: text('language', { enum: LANGUAGES }).notNull(),
  style: text('style', { enum: DOCUMENT_STYLES }).notNull().default('site'),
  placeAndDate: text('place_and_date').notNull(),
  subject: text('subject').notNull(),
  greeting: text('greeting').notNull(),
  paragraphs: text('paragraphs').array().notNull().default([]),
  closing: text('closing').notNull(),
  state: text('state', { enum: LETTER_STATES }).notNull().default('draft'),
  draftedByModel: boolean('drafted_by_model').notNull().default(false),
  reviewed: boolean('reviewed').notNull().default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  exportedAt: moment('exported_at'),
  sentAt: moment('sent_at'),
}, table => [
  index('letters_contact_id_index').on(table.contactId),
  check('letters_language', oneOf(table.language, LANGUAGES)),
  check('letters_style', oneOf(table.style, DOCUMENT_STYLES)),
  check('letters_state', oneOf(table.state, LETTER_STATES)),
  check('letters_subject_length', atMost(table.subject, 140)),
  check('letters_closing_length', atMost(table.closing, 300)),
  check('letters_paragraph_count', sql`cardinality(${table.paragraphs}) <= 6`),
])

/** The base paragraphs of the letters, one default at most per language and part. */
export const letterBlocks = pgTable('letter_blocks', {
  id: uuid('id').primaryKey().defaultRandom(),
  language: text('language', { enum: LANGUAGES }).notNull(),
  part: text('part', { enum: LETTER_PARTS }).notNull(),
  label: text('label').notNull(),
  text: text('text').notNull(),
  isDefault: boolean('is_default').notNull().default(false),
  updatedAt: updatedAt(),
}, table => [
  uniqueIndex('letter_blocks_one_default_index').on(table.language, table.part).where(sql`${table.isDefault}`),
  check('letter_blocks_language', oneOf(table.language, LANGUAGES)),
  check('letter_blocks_part', oneOf(table.part, LETTER_PARTS)),
  check('letter_blocks_text_length', atMost(table.text, 1_500)),
])

/**
 * The trail of an application. When a contact goes, the events that name the person keep their date and lose their note
 * (trigger `contacts_forget_events`).
 */
export const applicationEvents = pgTable('application_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  applicationId: uuid('application_id').notNull().references(() => applications.id, { onDelete: 'cascade' }),
  type: text('type', { enum: EVENT_TYPES }).notNull(),
  // The date of the event itself: an interview is noted before it takes place.
  happensAt: moment('happens_at').notNull().defaultNow(),
  // The new status, when the event is a change of status.
  status: text('status', { enum: APPLICATION_STATUSES }),
  interviewFormat: text('interview_format', { enum: INTERVIEW_FORMATS }),
  contactId: uuid('contact_id').references(() => contacts.id, { onDelete: 'set null' }),
  mailId: uuid('mail_id').references(() => mails.id, { onDelete: 'set null' }),
  letterId: uuid('letter_id').references(() => letters.id, { onDelete: 'set null' }),
  note: text('note'),
  createdAt: createdAt(),
}, table => [
  index('application_events_application_id_happens_at_index').on(table.applicationId, table.happensAt),
  index('application_events_contact_id_index').on(table.contactId),
  index('application_events_mail_id_index').on(table.mailId),
  index('application_events_letter_id_index').on(table.letterId),
  check('application_events_type', oneOf(table.type, EVENT_TYPES)),
  check('application_events_status', oneOf(table.status, APPLICATION_STATUSES)),
  check('application_events_interview_format', oneOf(table.interviewFormat, INTERVIEW_FORMATS)),
  check('application_events_note_length', atMost(table.note, 5_000)),
])

/** The addresses never to write to again, by a keyed hash: the address itself is not kept. */
export const suppressions = pgTable('suppressions', {
  emailHash: text('email_hash').primaryKey(),
  createdAt: createdAt(),
})

/**
 * What happened in the area. Entries are added and read, never changed; they can be deleted after twelve months only
 * (trigger `audit_log_append_only`).
 */
export const auditLog = pgTable('audit_log', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  createdAt: createdAt(),
  action: text('action').notNull(),
  target: text('target'),
  result: text('result', { enum: AUDIT_RESULTS }).notNull(),
  ipHash: text('ip_hash'),
  browser: text('browser'),
}, table => [
  index('audit_log_created_at_index').on(table.createdAt),
  check('audit_log_result', oneOf(table.result, AUDIT_RESULTS)),
])
