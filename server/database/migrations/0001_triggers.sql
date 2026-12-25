-- The two rules that a constraint cannot carry.

-- A deleted contact leaves no text behind (Spec 28): the events that name the person, or that come from an e-mail or a
-- letter to the person, keep their date and lose their note. Here, because a contact goes three ways: Arthur's choice,
-- an objection, the end of the retention period.
CREATE FUNCTION public.forget_contact_events() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  -- The links go in the same update: cleared one by one by the foreign keys, the row would be checked half-way through.
  UPDATE public.application_events SET note = NULL, contact_id = NULL, mail_id = NULL, letter_id = NULL
  WHERE contact_id = OLD.id
    OR mail_id IN (SELECT id FROM public.mails WHERE contact_id = OLD.id)
    OR letter_id IN (SELECT id FROM public.letters WHERE contact_id = OLD.id);
  RETURN OLD;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER contacts_forget_events BEFORE DELETE ON public.contacts
  FOR EACH ROW EXECUTE FUNCTION public.forget_contact_events();
--> statement-breakpoint

-- The audit log is append-only for everyone, the site included (Spec 21): Scaleway's Serverless SQL Database refuses
-- GRANT and REVOKE, so the right to insert alone cannot be given to a role. Entries are kept twelve months; past that,
-- and only then, they may be deleted.
CREATE FUNCTION public.protect_audit_log() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.created_at < now() - interval '12 months' THEN
      RETURN OLD;
    END IF;
  END IF;
  RAISE EXCEPTION 'audit_log is append-only';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER audit_log_append_only BEFORE UPDATE OR DELETE ON public.audit_log
  FOR EACH ROW EXECUTE FUNCTION public.protect_audit_log();
--> statement-breakpoint
CREATE TRIGGER audit_log_no_truncate BEFORE TRUNCATE ON public.audit_log
  FOR EACH STATEMENT EXECUTE FUNCTION public.protect_audit_log();
