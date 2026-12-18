# LEONIDA Community Backend

## Current status

- The forum interface is a static Vite site.
- The current topic composer stores drafts in the visitor's browser only.
- Public category and topic GET endpoints are connected to the Preview D1 database; no public write endpoints exist yet.
- The Preview database contains clearly labelled synthetic demo accounts and discussion content (8 demo members, 14 topics, 28 replies) for layout testing. A disclosure banner and per-author demo labels identify this content.
- `functions/api/health.js` is a read-only Pages Function health check. It checks the existing `COMMUNITY_DB` binding and does not create accounts or accept posts.
- `migrations/0001_leonida_forum.sql` was applied to the Preview-only D1 database on 18 December 2026. The schema was verified read-only after application.

## Existing infrastructure discovered

The Cloudflare Pages project already exposes a D1 database binding named `COMMUNITY_DB` in its Preview deployments. The database is named `leonida-community-preview` and already contains the tables `users`, `sessions`, `posts`, `post_comments`, `post_likes`, `post_reports`, `progress`, and `auth_events`.

The existing account model includes username, display name, password hash and salt, platform, bio, public-progress preference, and account status. Existing sessions store token hashes and expiry. The new forum schema deliberately reuses these existing `users` and `sessions` tables; it does not recreate, alter, or delete them. New tables use the `forum_` prefix to avoid collisions with the earlier player-community system.

All schema inspection so far has been read-only. Existing user or session records were not queried or modified.

## Planned architecture

- Cloudflare Pages Functions: same-origin `/api/*` endpoints.
- Existing Cloudflare D1 Preview binding: `COMMUNITY_DB`.
- D1 forum extension: categories, topics, replies, reactions, private conversations, notifications, reports, moderation actions, and reputation events.
- Cloudflare Turnstile: bot challenge on registration and other abuse-prone public actions, verified server-side.
- No paid external services are required by this design.

## Additive data model

The migration creates only new `forum_*` tables:
- `forum_member_roles` maps existing users to member/moderator/admin roles without changing the legacy users table.
- `forum_categories`, `forum_topics`, and `forum_replies` power the discussion board.
- `forum_topic_likes` and `forum_reply_likes` prevent duplicate reactions per member.
- `forum_conversations`, `forum_conversation_members`, and `forum_messages` support private messaging.
- `forum_notifications` tracks replies, mentions, likes, messages, and moderation notices.
- `forum_reports` and `forum_moderation_actions` provide moderation queues and an audit trail.
- `forum_reputation_events` records reputation changes.

## Security requirements before public writes

1. Preserve the existing password verifier until its exact algorithm is confirmed. New password storage must use a maintained password-hashing implementation (Argon2id preferred where supported); plaintext passwords are never stored.
2. Session cookies must be `HttpOnly`, `Secure`, and `SameSite=Lax` or stricter, with opaque high-entropy tokens. Store only a cryptographic hash of each token in D1.
3. Mutating requests must validate origin/CSRF protections, payload shape, length limits, and the authenticated user's status and role.
4. Use prepared SQL statements for every user-supplied value.
5. Add per-account and per-IP rate limits; verify Turnstile server-side on registration and high-risk actions.
6. Enforce moderator/admin authorization on the server, never only in the UI.
7. Private messages must be accessible only to conversation members. Do not expose message bodies in public logs or notifications.
8. Keep moderation actions auditable. Use status/tombstone fields where appropriate.
9. Add automated tests for authentication, authorization, CSRF, validation, rate limiting, and privacy before enabling public writes.

## Rollout sequence

1. Preview D1 binding and additive forum schema are connected and verified.
2. Exclude every user present in `forum_demo_members` from authentication, account recovery, and session issuance. Never allow login with demo placeholder password fields.
3. Review the legacy account/session implementation and password verifier before connecting login.
4. Implement and test account registration, login, logout, and session rotation.
5. Implement authenticated topic creation, replies, reactions, and pagination.
6. Add profiles, notifications, and private messaging.
7. Add reports, moderation tools, reputation rules, and admin audit views.
8. Only after preview validation, separately approve any production database, production binding, or public launch.

## Safe activation

Do not apply migrations or run writes against any database during routine code changes. The Pages Preview deployment metadata already shows the `COMMUNITY_DB` binding, but the production environment must be checked independently before any production work. The health endpoint is read-only and returns HTTP 503 when the binding is missing or unavailable.

Cloudflare Pages supports D1 bindings through **Workers & Pages → the Pages project → Settings → Bindings**. Never point preview tests at production data.
