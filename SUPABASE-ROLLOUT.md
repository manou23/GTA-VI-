# LEONIDA — Supabase rollout plan

## Current state

The PostgreSQL schema is prepared in `supabase/migrations/20261218000100_player_platform.sql`.
It is committed as a foundation only. It has **not** been applied to a live Supabase project, and the production site still uses its existing Cloudflare Pages Functions + D1 community backend. No user records have been moved.

## What the migration creates

- Supabase Auth-linked player profiles. Passwords remain managed by Supabase Auth.
- Private JSONB progress with a revision number and an atomic compare-and-swap RPC.
- Achievement catalog and player unlock records. Unlock writes are reserved for trusted server-side code.
- Discoveries, comments, likes, and reports.
- A private admin-membership table that normal clients cannot modify.
- RLS policies for public content, private progress, owner writes, and moderator actions.
- A public-read `discovery-media` bucket with an 8 MiB limit and JPEG/PNG/WebP allowlist; uploads are restricted to the authenticated user's folder.
- Database-side daily limits: 5 discoveries, 10 reports, and 30 comments per account per rolling 24 hours.

## Apply only after creating the Supabase project

1. Create a Supabase project in a region chosen after checking latency from the expected player audience.
2. Keep the project in a separate staging environment first.
3. Apply the migration with the Supabase CLI after linking the staging project:
   `supabase db push`
4. Test RLS with at least two normal accounts and one moderator account. Verify that one player cannot read or edit another player's progress, profile-private fields, pending discoveries, or reports.
5. Configure Google and Discord providers in **Authentication → Providers**. Register the callback URL shown by Supabase with each OAuth provider and restrict allowed redirect URLs to the real site and staging site.
6. Grant the first moderator explicitly from the SQL editor by inserting the verified Auth user UUID into `private.admin_users`. Never expose this table or the service-role key to the browser.
7. Configure storage lifecycle/retention and test MIME type, file size, ownership, and public image retrieval.

## Application secrets

- Browser: Supabase project URL and the publishable/anon key only. RLS must remain enabled.
- Server only: service-role key, if a trusted server-side operation truly needs it. Store it in deployment secrets; never prefix it with `NEXT_PUBLIC_`, commit it, or send it to a browser.
- OAuth client secrets remain in Supabase provider configuration, not in repository files.

## Backups and recovery

Backups are **not enabled by this SQL migration**. Check the selected Supabase plan's backup/PITR availability and retention in the dashboard. Before launch, document the restore procedure and perform a restore drill. If the chosen plan does not provide the required daily backups, configure an encrypted daily export to a separate private destination and verify that it can be restored.

## Migration safety

- Do not point production traffic at this schema until staging tests pass.
- Do not copy D1 users' password hashes into Supabase Auth. Existing users should receive a safe account-migration/recovery flow; passwords are not portable as ordinary profile data.
- Preserve existing local progress and migrate it with an explicit, tested reconciliation process.
- Keep the D1 backend available during a controlled transition; switch traffic only after auth, progress, uploads, moderation, and rollback are tested.
- The current site is still a static/Cloudflare Pages application. A Next.js + TypeScript + Tailwind front-end migration is a separate implementation phase, not something this SQL file performs.
