# LEONIDA Community Backend

## Current Preview implementation

- Arabic RTL forum homepage with a classic parent-board / sub-board directory structure inspired by established discussion forums.
- Dedicated topic and category pages. Category browsing supports server-side search, sorting, and pagination.
- Public read APIs: `/api/forum/categories`, `/api/forum/topics`, `/api/forum/topic`.
- Member account UI: `/account.html`.
- Authentication APIs: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, and `POST /api/auth/logout`.
- New account passwords use Web Crypto PBKDF2-HMAC-SHA-256 with 600,000 iterations and a random 128-bit salt. No plaintext password is stored.
- Sessions use 256-bit random opaque tokens. Only SHA-256 token hashes are stored in the existing `sessions` table. The browser cookie is `HttpOnly; Secure; SameSite=Lax; Path=/`.
- Mutating authentication requests require a same-origin Origin header. Registration and login have D1-backed per-IP/username throttles. Topic/reply writes are throttled per member and client IP.
- Demo users in `forum_demo_members` are excluded from authentication and session lookup.
- The eight demo members and their 14 topics / 28 replies remain explicitly labelled as synthetic preview content.
- Public member profile pages show public profile fields, member role, join date, contribution counts, and recent topics; private account data is never returned. Members can edit their display name, platform, and short bio from the account dashboard.
- Authenticated topic/reply reactions toggle safely per member. Notifications are generated for replies and likes, and a private notification inbox supports marking all as read.
- Members can report topics and replies. Role-protected moderation APIs and an admin dashboard support report review, hide/restore/lock/pin/remove actions, user suspension, and an audit trail.
- Authenticated members can publish public topics and replies. Replying to another member creates a notification, and the UI supports quoting existing replies.
- Topic creation and replies are protected by same-origin checks, authenticated sessions, payload limits, prepared statements, and D1-backed per-member throttles.
- Private one-to-one messaging is available through `/messages.html` and `GET/POST /api/forum/messages`. Conversation membership is checked server-side; messages are private to the two participants, writes are same-origin protected and rate-limited, and new messages create inbox notifications. Demo members cannot receive or initiate private conversations.
- The moderation dashboard currently reviews topic/reply reports and supports hide/restore/lock/pin/remove actions. User suspension and message moderation are not yet exposed in the UI/API. Reputation tables exist but reputation scoring rules are not active.

## Existing Preview infrastructure

The Cloudflare Pages Preview environment exposes a D1 binding named `COMMUNITY_DB`, connected to `leonida-community-preview`. Its existing `users` and `sessions` tables are reused without alteration. The session schema stores `id`, `user_id`, `token_hash`, `expires_at`, and `created_at`.

A read-only schema inspection found no non-demo user accounts in the Preview database at the time of review. No user password values or session tokens were read. Demo placeholder credentials are never accepted.

## Migrations

- `0001_leonida_forum.sql`: forum boards, topics, replies, reactions, messaging, notification, moderation, and reputation tables. Applied to Preview on 18 December 2026.
- `0002_preview_demo_content.sql`: synthetic demo data only; do not apply to production.
- `0003_forum_hierarchy_and_auth_limits.sql`: adds `parent_id` for nested boards and the `forum_auth_rate_limits` table. This migration must be applied to Preview before registration/login, topic/reply writes, and the nested directory can operate.
- `0004_player_discoveries.sql`: adds member-owned private field notes. Applied to the Preview D1 database on 23 December 2026; the table and owner index were verified. It is additive and does not alter existing users or sessions. End-to-end account isolation tests are still required before enabling the feature broadly.

## Security and launch gates

1. The new account password format is versioned as `pbkdf2-sha256$600000$...`. Existing legacy password formats are not silently guessed or migrated. If real legacy accounts are introduced later, identify and test their original verifier before supporting their login.
2. Registration currently has no email verification because the existing account schema has no verified-email field. Add verification and a recovery channel before opening registration to a broad public audience.
3. Add Cloudflare Turnstile and verify its token server-side before enabling open public registration. Current D1 throttling is a baseline, not a substitute for bot protection.
4. Add per-account and per-IP throttles to every public write endpoint. Keep request bodies bounded and use prepared statements.
5. All mutating endpoints must enforce same-origin / CSRF protections and validate user status and role server-side.
6. Moderator/admin authorization must be checked in the API, never only in the interface.
7. Private messages must be accessible only to conversation members and must not appear in public logs.
8. Keep moderation actions auditable. Prefer hidden / removed states over destructive deletion where appropriate.
9. Add automated tests for authentication, authorization, CSRF, validation, rate limiting, and privacy before public launch.

## Private player discoveries

The field journal remains local-first and continues to work without an account. Migration `0004_player_discoveries.sql` is now present in Preview. When a member is signed in, notes are synchronized to D1 under that member's `user_id`. Reads and deletes are scoped to the authenticated owner; notes are not public. The endpoint validates category/status, bounds fields, accepts only HTTP(S) evidence links, checks same-origin on writes, and applies per-member/IP rate limits. The UI keeps local storage and JSON export as a fallback. Cloud sync is not considered enabled until the Preview migration and cross-account privacy tests pass.

## Remaining implementation sequence

1. Apply migration 0003 to the Preview D1 database only, then test registration, login, session lookup, logout, and rate limits end to end.
2. Add reactions and a complete member profile page, then test topic/reply writes end to end.
3. Add public member profiles and profile activity.
4. Add reporting, moderator queues, admin tools, and audit history.
5. Add notifications and private messaging with strict membership checks.
6. Add Turnstile and email verification / recovery before a public registration launch.
7. Only after Preview validation, separately approve any production database, production binding, or public rollout.

## Safety boundary

All work remains on `feat/leonida-community-forum` and the Cloudflare Pages Preview environment. Do not apply demo seeds to production, do not modify production bindings or databases, and do not merge the pull request without separate approval.
