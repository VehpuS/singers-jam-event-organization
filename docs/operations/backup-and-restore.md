# Backup and restore

Neon's Free plan keeps 6 hours of restore history. The [Nightly backup](../../.github/workflows/backup.yml) workflow adds a nightly `pg_dump`, encrypted with a passphrase, kept for 30 days as a workflow artifact.

## One-time setup

1. In GitHub, open **Settings > Environments**, create an environment named `production`, limit its deployment branches to `main`, and leave required reviewers off (the nightly job must run unattended). Add two environment secrets to it:
   - `DATABASE_URL_UNPOOLED`: the production direct connection string (the same value as in Vercel).
   - `BACKUP_PASSPHRASE`: a long random passphrase, for example from `openssl rand -base64 32`. Keep a copy in a password manager: without it the backups can't be opened.
2. Run the workflow once by hand (**Actions > Nightly backup > Run workflow**) and check that an artifact appears.

The backup job names `environment: production`, so it can read these secrets. Because the environment only allows `main`, the job runs from `main` only, which is where scheduled runs start; a manual run must also pick `main`. Until both secrets exist, the workflow skips with a warning instead of failing.

## Restore

1. Download the artifact from the workflow run you want (**Actions > Nightly backup > the run > Artifacts**) and unzip it.
2. Decrypt it:
   ```sh
   gpg --decrypt singer-jam-YYYY-MM-DDTHHMM.dump.gpg > backup.dump
   ```
3. Restore into a new Neon branch first, so production stays untouched while you check it. In the Neon console, create a branch, copy its direct connection string, then:
   ```sh
   pg_restore --clean --if-exists --no-owner --no-privileges -d "<branch direct connection string>" backup.dump
   ```
   `pg_restore` must be the same major version as the backup's `pg_dump` (18) or newer. `docker run --rm -it -v "$PWD:/b" postgres:18 pg_restore ... /b/backup.dump` works without installing it.
4. When the data looks right, either restore the same way into production or make the restored branch the default branch in Neon.
5. Delete `backup.dump` from your computer afterwards: it contains every singer's email.
