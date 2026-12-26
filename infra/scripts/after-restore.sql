-- After a backup is restored, and before the site reaches the database: deletes again what was deleted since the backup,
-- from the files of before-restore.sql. All or nothing. See “Restoring a backup” in infra/README.md.
--   psql … -f after-restore.sql                      says what would be deleted, and changes nothing
--   psql … -v apply=all -f after-restore.sql         does it
--   psql … -v apply=objections -f after-restore.sql  after an accidental loss: keeps every row the backup brought back
\if :{?apply}
\else
  \set apply nothing
\endif
select :'apply' in ('all', 'objections') as is_applied, :'apply' <> 'objections' as deletes_rows \gset

begin;

create temp table kept (kind text, id text, primary key (kind, id)) on commit drop;
create temp table old_suppressions (like suppressions) on commit drop;
create temp table old_setup_tokens (like setup_tokens) on commit drop;
create temp table old_audit_log (like audit_log) on commit drop;
\copy kept from 'kept.csv' csv
\copy old_suppressions from 'suppressions.csv' csv
\copy old_setup_tokens from 'setup_tokens.csv' csv
\copy old_audit_log from 'audit_log.csv' csv

do $$
begin
  -- The area always has a way to sign in: without one, the files come from an empty database or from a failed export.
  if not exists (select from kept where kind in ('passkeys', 'password_sign_ins')) then
    raise exception 'kept.csv holds no way to sign in: it does not come from a working database, nothing is changed';
  end if;
  -- Something wrote to the restored database already: its entries would hide the real ones.
  if exists (select from old_audit_log as old join audit_log as entry using (id) where (old.created_at, old.action, old.result) is distinct from (entry.created_at, entry.action, entry.result)) then
    raise exception 'the audit log changed since the restore: the site still reaches the database, nothing is changed';
  end if;
end $$;

create temp view gone as
  select present.kind, present.id from (
    select 'passkeys' as kind, id::text from passkeys union all select 'password_sign_ins', id::text from password_sign_ins union all select 'contacts', id::text from contacts
    union all select 'applications', id::text from applications union all select 'application_events', id::text from application_events
    union all select 'mails', id::text from mails union all select 'letters', id::text from letters union all select 'letter_blocks', id::text from letter_blocks
  ) as present where not exists (select from kept where kept.kind = present.kind and kept.id = present.id);

\echo 'Rows of the backup that no longer existed just before the restore:'
select kind, count(*) from gone group by kind order by kind;

\if :deletes_rows
-- The names of the people who go, out of what was typed on their applications: the rule of deleteContacts
-- (server/repositories/contacts.ts).
do $$
declare
  person record;
  pattern text;
begin
  for person in select * from contacts where id::text in (select id from gone where kind = 'contacts') loop
    pattern := '\m(' || regexp_replace(regexp_replace(person.first_name || ' ' || person.last_name, '([^[:alnum:]\s])', '\\\1', 'g'), '\s+', '\\s+', 'g')
      || '|' || regexp_replace(person.email, '([^[:alnum:]\s])', '\\\1', 'g') || ')\M';
    update application_events set note = regexp_replace(note, pattern, '…', 'gi')
      where application_id in (select application_id from application_contacts where contact_id = person.id);
    update applications set notes = regexp_replace(notes, pattern, '…', 'gi'), next_action = regexp_replace(next_action, pattern, '…', 'gi'), offer_text = regexp_replace(offer_text, pattern, '…', 'gi')
      where id in (select application_id from application_contacts where contact_id = person.id);
  end loop;
end $$;

delete from contacts where id::text in (select id from gone where kind = 'contacts');
delete from applications where id::text in (select id from gone where kind = 'applications');
delete from application_events where id::text in (select id from gone where kind = 'application_events');
delete from mails where id::text in (select id from gone where kind = 'mails');
delete from letters where id::text in (select id from gone where kind = 'letters');
delete from letter_blocks where id::text in (select id from gone where kind = 'letter_blocks');
\endif

-- In every case: a passkey taken away, or a password changed, was perhaps stolen.
delete from password_sign_ins where id::text in (select id from gone where kind = 'password_sign_ins');
delete from passkeys where id::text in (select id from gone where kind = 'passkeys');
delete from sessions;
delete from auth_challenges;

insert into suppressions select * from old_suppressions on conflict do nothing;
insert into setup_tokens select * from old_setup_tokens on conflict do nothing;
insert into audit_log overriding system value select * from old_audit_log on conflict do nothing;
select setval(pg_get_serial_sequence('audit_log', 'id'), (select coalesce(max(id), 0) + 1 from audit_log), false);

\if :is_applied
  commit;
  \echo 'Done.'
\else
  rollback;
  \echo 'Nothing changed. Read the table above, then run again with -v apply=all, or apply=objections after an accidental loss.'
\endif
