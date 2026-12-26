-- Before a backup is restored: writes in the current folder what still exists, so that after-restore.sql can delete the
-- rest again. Ids and hashes only. A password closed by ten wrong codes counts as gone: the backup would open it again. See “Restoring a backup” in infra/README.md.
\copy (select 'passkeys', id::text from passkeys union all select 'password_sign_ins', id::text from password_sign_ins where wrong_codes < 10 union all select 'contacts', id::text from contacts union all select 'applications', id::text from applications union all select 'application_events', id::text from application_events union all select 'mails', id::text from mails union all select 'letters', id::text from letters union all select 'letter_blocks', id::text from letter_blocks) to 'kept.csv' csv
\copy suppressions to 'suppressions.csv' csv
\copy setup_tokens to 'setup_tokens.csv' csv
\copy audit_log to 'audit_log.csv' csv
