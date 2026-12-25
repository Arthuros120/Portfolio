CREATE TABLE "application_contacts" (
	"application_id" uuid NOT NULL,
	"contact_id" uuid NOT NULL,
	"is_main" boolean DEFAULT false NOT NULL,
	CONSTRAINT "application_contacts_application_id_contact_id_pk" PRIMARY KEY("application_id","contact_id")
);
--> statement-breakpoint
CREATE TABLE "application_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"application_id" uuid NOT NULL,
	"type" text NOT NULL,
	"happens_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" text,
	"interview_format" text,
	"contact_id" uuid,
	"mail_id" uuid,
	"letter_id" uuid,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "application_events_type" CHECK ("application_events"."type" in ('created', 'status-changed', 'sent', 'follow-up', 'answered', 'interview', 'offer', 'letter-exported', 'closed')),
	CONSTRAINT "application_events_status" CHECK ("application_events"."status" in ('to-prepare', 'sent', 'answered', 'interview', 'offer', 'closed')),
	CONSTRAINT "application_events_interview_format" CHECK ("application_events"."interview_format" in ('phone', 'video', 'on-site')),
	CONSTRAINT "application_events_note_length" CHECK (char_length("application_events"."note") <= 5000)
);
--> statement-breakpoint
CREATE TABLE "applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"job_title" text NOT NULL,
	"company" text NOT NULL,
	"place" text,
	"contract" text,
	"kind" text DEFAULT 'offer' NOT NULL,
	"offer_reference" text,
	"offer_url" text,
	"offer_source" text,
	"offer_text" text,
	"status" text DEFAULT 'to-prepare' NOT NULL,
	"outcome" text,
	"sent_via" text,
	"sent_at" timestamp with time zone,
	"cv_file" text,
	"cv_built_on" date,
	"next_action" text,
	"next_action_at" timestamp with time zone,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "applications_contract" CHECK ("applications"."contract" in ('cdi', 'cdd', 'freelance', 'interim')),
	CONSTRAINT "applications_kind" CHECK ("applications"."kind" in ('offer', 'spontaneous')),
	CONSTRAINT "applications_status" CHECK ("applications"."status" in ('to-prepare', 'sent', 'answered', 'interview', 'offer', 'closed')),
	CONSTRAINT "applications_outcome" CHECK ("applications"."outcome" in ('accepted', 'refused', 'declined', 'no-answer', 'withdrawn')),
	CONSTRAINT "applications_outcome_when_closed" CHECK (("applications"."status" = 'closed') = ("applications"."outcome" is not null)),
	CONSTRAINT "applications_sent_via" CHECK ("applications"."sent_via" in ('site-mail', 'own-mail', 'form', 'linkedin', 'other')),
	CONSTRAINT "applications_offer_url_scheme" CHECK ("applications"."offer_url" ~* '^https?://'),
	CONSTRAINT "applications_job_title_length" CHECK (char_length("applications"."job_title") <= 120),
	CONSTRAINT "applications_company_length" CHECK (char_length("applications"."company") <= 120),
	CONSTRAINT "applications_offer_url_length" CHECK (char_length("applications"."offer_url") <= 500),
	CONSTRAINT "applications_offer_text_length" CHECK (char_length("applications"."offer_text") <= 20000),
	CONSTRAINT "applications_next_action_length" CHECK (char_length("applications"."next_action") <= 140),
	CONSTRAINT "applications_notes_length" CHECK (char_length("applications"."notes") <= 5000)
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "audit_log_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"action" text NOT NULL,
	"target" text,
	"result" text NOT NULL,
	"ip_hash" text,
	"browser" text,
	CONSTRAINT "audit_log_result" CHECK ("audit_log"."result" in ('ok', 'refused'))
);
--> statement-breakpoint
CREATE TABLE "auth_challenges" (
	"attempt_id" text PRIMARY KEY NOT NULL,
	"challenge" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text NOT NULL,
	"company" text NOT NULL,
	"role" text,
	"language" text DEFAULT 'fr' NOT NULL,
	"source" text NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_contact_at" timestamp with time zone,
	"objection_token_hash" text,
	CONSTRAINT "contacts_objection_token_hash_unique" UNIQUE("objection_token_hash"),
	CONSTRAINT "contacts_email_lower_case" CHECK ("contacts"."email" = lower("contacts"."email")),
	CONSTRAINT "contacts_language" CHECK ("contacts"."language" in ('fr', 'en')),
	CONSTRAINT "contacts_source_given" CHECK (btrim("contacts"."source") <> '')
);
--> statement-breakpoint
CREATE TABLE "letter_blocks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"language" text NOT NULL,
	"part" text NOT NULL,
	"label" text NOT NULL,
	"text" text NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "letter_blocks_language" CHECK ("letter_blocks"."language" in ('fr', 'en')),
	CONSTRAINT "letter_blocks_part" CHECK ("letter_blocks"."part" in ('opening', 'path', 'motivation', 'closing')),
	CONSTRAINT "letter_blocks_text_length" CHECK (char_length("letter_blocks"."text") <= 1500)
);
--> statement-breakpoint
CREATE TABLE "letters" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"application_id" uuid NOT NULL,
	"contact_id" uuid,
	"recipient" text[] DEFAULT '{}' NOT NULL,
	"language" text NOT NULL,
	"style" text DEFAULT 'site' NOT NULL,
	"place_and_date" text NOT NULL,
	"subject" text NOT NULL,
	"greeting" text NOT NULL,
	"paragraphs" text[] DEFAULT '{}' NOT NULL,
	"closing" text NOT NULL,
	"state" text DEFAULT 'draft' NOT NULL,
	"drafted_by_model" boolean DEFAULT false NOT NULL,
	"reviewed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"exported_at" timestamp with time zone,
	"sent_at" timestamp with time zone,
	CONSTRAINT "letters_application_id_unique" UNIQUE("application_id"),
	CONSTRAINT "letters_language" CHECK ("letters"."language" in ('fr', 'en')),
	CONSTRAINT "letters_style" CHECK ("letters"."style" in ('site', 'plain')),
	CONSTRAINT "letters_state" CHECK ("letters"."state" in ('draft', 'exported', 'sent')),
	CONSTRAINT "letters_subject_length" CHECK (char_length("letters"."subject") <= 140),
	CONSTRAINT "letters_closing_length" CHECK (char_length("letters"."closing") <= 300),
	CONSTRAINT "letters_paragraph_count" CHECK (cardinality("letters"."paragraphs") <= 6)
);
--> statement-breakpoint
CREATE TABLE "mails" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"application_id" uuid NOT NULL,
	"contact_id" uuid NOT NULL,
	"template" text NOT NULL,
	"language" text NOT NULL,
	"subject" text NOT NULL,
	"html" text NOT NULL,
	"text" text NOT NULL,
	"cv_file" text,
	"state" text DEFAULT 'draft' NOT NULL,
	"provider_message_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	"error" text,
	CONSTRAINT "mails_template" CHECK ("mails"."template" in ('application', 'first-contact', 'follow-up', 'thank-you')),
	CONSTRAINT "mails_language" CHECK ("mails"."language" in ('fr', 'en')),
	CONSTRAINT "mails_state" CHECK ("mails"."state" in ('draft', 'sent', 'failed')),
	CONSTRAINT "mails_sent_at_when_sent" CHECK (("mails"."state" = 'sent') = ("mails"."sent_at" is not null))
);
--> statement-breakpoint
CREATE TABLE "passkeys" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"credential_id" text NOT NULL,
	"public_key" text NOT NULL,
	"counter" bigint DEFAULT 0 NOT NULL,
	"backed_up" boolean NOT NULL,
	"device_type" text NOT NULL,
	"transports" text[] DEFAULT '{}' NOT NULL,
	"label" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_used_at" timestamp with time zone,
	CONSTRAINT "passkeys_credential_id_unique" UNIQUE("credential_id")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"passkey_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"fresh_at" timestamp with time zone DEFAULT now() NOT NULL,
	"browser" text NOT NULL,
	"ip_hash" text NOT NULL,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "setup_tokens" (
	"hash" text PRIMARY KEY NOT NULL,
	"used_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "suppressions" (
	"email_hash" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "application_contacts" ADD CONSTRAINT "application_contacts_application_id_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "application_contacts" ADD CONSTRAINT "application_contacts_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "application_events" ADD CONSTRAINT "application_events_application_id_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "application_events" ADD CONSTRAINT "application_events_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "application_events" ADD CONSTRAINT "application_events_mail_id_mails_id_fk" FOREIGN KEY ("mail_id") REFERENCES "public"."mails"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "application_events" ADD CONSTRAINT "application_events_letter_id_letters_id_fk" FOREIGN KEY ("letter_id") REFERENCES "public"."letters"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "letters" ADD CONSTRAINT "letters_application_id_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "letters" ADD CONSTRAINT "letters_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mails" ADD CONSTRAINT "mails_application_id_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mails" ADD CONSTRAINT "mails_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_passkey_id_passkeys_id_fk" FOREIGN KEY ("passkey_id") REFERENCES "public"."passkeys"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "application_contacts_contact_id_index" ON "application_contacts" USING btree ("contact_id");--> statement-breakpoint
CREATE UNIQUE INDEX "application_contacts_one_main_index" ON "application_contacts" USING btree ("application_id") WHERE "application_contacts"."is_main";--> statement-breakpoint
CREATE INDEX "application_events_application_id_happens_at_index" ON "application_events" USING btree ("application_id","happens_at");--> statement-breakpoint
CREATE INDEX "application_events_contact_id_index" ON "application_events" USING btree ("contact_id");--> statement-breakpoint
CREATE INDEX "application_events_mail_id_index" ON "application_events" USING btree ("mail_id");--> statement-breakpoint
CREATE INDEX "application_events_letter_id_index" ON "application_events" USING btree ("letter_id");--> statement-breakpoint
CREATE INDEX "applications_status_next_action_at_index" ON "applications" USING btree ("status","next_action_at");--> statement-breakpoint
CREATE INDEX "applications_sent_at_index" ON "applications" USING btree ("sent_at");--> statement-breakpoint
CREATE INDEX "audit_log_created_at_index" ON "audit_log" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "auth_challenges_created_at_index" ON "auth_challenges" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "contacts_email_index" ON "contacts" USING btree (lower("email"));--> statement-breakpoint
CREATE UNIQUE INDEX "letter_blocks_one_default_index" ON "letter_blocks" USING btree ("language","part") WHERE "letter_blocks"."is_default";--> statement-breakpoint
CREATE INDEX "letters_contact_id_index" ON "letters" USING btree ("contact_id");--> statement-breakpoint
CREATE INDEX "mails_contact_id_created_at_index" ON "mails" USING btree ("contact_id","created_at");--> statement-breakpoint
CREATE INDEX "mails_application_id_index" ON "mails" USING btree ("application_id");--> statement-breakpoint
CREATE INDEX "sessions_passkey_id_index" ON "sessions" USING btree ("passkey_id");