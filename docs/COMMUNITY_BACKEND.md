# LEONIDA Community Backend

This document describes the staged backend for the Arabic GTA VI community forum.

## Current status

- The forum interface is a static Vite site.
- The current topic composer stores drafts in the visitor's browser only.
- Seed topics are illustrative UI examples, not real community activity.
- `functions/api/health.js` is a Pages Function scaffold. It reports whether the `LEONIDA_DB` binding is connected; it does not create accounts or accept posts.
- `migrations/0001_leonida_forum.sql` defines the initial D1 schema. It has **not** been applied to any Cloudflare database.

## Planned architecture

- Cloudflare Pages Functions: same-origin `/api/*` endpoints.
- Cloudflare D1: users, sessions, categories, topics, replies, reactions, private conversations, notifications, reports, moderation actions, and reputation events.
- Cloudflare Turnstile: bot challenge on registration and other abuse-prone public actions, verified server-side.
- No paid external services are required by this design.

## Data model

The first migration creates:
- `users` and `sessions` for account identity and revocable sessions.
- `categories`, `topics`, and `replies` for the public discussion board.
- `topic_reactions` and `reply_reactions` with unique user-target pairs.
- `conversations`, `conversation_members`, and `messages` for private messaging.
- `notifications` for member activity.
- `reports` and `moderation_actions` for traceable moderation.
- `reputation_events` for an auditable points history.

## Security requirements before public writes

1. Passwords must be hashed with a maintained password-hashing implementation (Argon2id preferred where supported); plaintext passwords are never stored.
2. Session cookies must be `HttpOnly`, `Secure`, and `SameSite=Lax` or stricter, with opaque high-entropy tokens. Store only a cryptographic hash of each token in D1.
3. Mutating requests must validate origin/CSRF protections, payload shape, length limits, and the authenticated user's status and role.
4. Use prepared SQL statements for every user-supplied value.
5. Add per-account and per-IP rate limits; verify Turnstile server-side on registration and high-risk actions.
6. Enforce moderator/admin authorization on the server, never only in the UI.
7. Private messages must be accessible only to conversation members. Do not expose message bodies in public logs or notifications.
8. Keep moderation actions auditable. Avoid hard deletion of evidence needed for abuse investigations; use status/tombstone fields where appropriate.
9. Add automated tests for authentication, authorization, CSRF, validation, rate limiting, and privacy before enabling public writes.

## Rollout sequence

1. Create an isolated D1 database for preview/staging and bind it as `LEONIDA_DB` to the Pages Preview environment only.
2. Apply the migration to that isolated database and verify the schema.
3. Implement and test account registration, login, logout, and session rotation.
4. Implement authenticated topic creation, replies, reactions, and pagination.
5. Add profile pages, notifications, and private messaging.
6. Add reports, moderation tools, reputation rules, and admin audit views.
7. Only after preview validation, separately approve any production database, production binding, or public launch.

## Safe activation

Do not bind a production database or apply migrations remotely as part of routine code changes. The repository currently has no Wrangler configuration and no D1 database identifier checked in. The Pages dashboard supports D1 bindings under **Workers & Pages → the Pages project → Settings → Bindings**. Configure a preview-only binding named `LEONIDA_DB`, then redeploy the Preview before testing the health endpoint.

Until that binding exists, `GET /api/health` intentionally returns HTTP 503 with `database: not_configured`. This is a truthful readiness signal, not a functioning community backend.
