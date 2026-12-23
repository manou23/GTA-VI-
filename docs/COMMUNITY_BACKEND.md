# LEONIDA Community Backend — Production Status

## Production deployment

- Public site: https://gta-vi-guide.pages.dev/
- Cloudflare Pages project: `gta-vi-guide`
- Production branch: `main`
- Latest deployment observed: successful production deployment from commit `6d2c1d61758a8b0a10d589435776220e32d8d959`.
- Health endpoint: `GET /api/health` returns `ok: true` and `database: connected`.
- Production D1 binding: `COMMUNITY_DB`, connected to the dedicated `leonida-community-production` database.
- Preview D1 remains separate as `leonida-community-preview`.

## Production forum data

- 7 parent boards and 14 child boards (21 active categories).
- 8 synthetic demo profiles, 14 starter topics and 28 demo replies.
- Every synthetic profile is registered in `forum_demo_members`, marked as a demo profile in API responses and labelled in the UI. Demo accounts cannot authenticate.
- Demo content is onboarding/sample content only. Do not count it as real members or organic community activity.
- Production data was seeded with child-board category assignments. The Preview-only migration `0002_preview_demo_content.sql` remains Preview-only and must not be run against Production.

## Implemented functionality

- Arabic RTL forum homepage, hierarchical category directory, topic/category pages, search, sorting and pagination.
- D1-backed categories, topics, replies, public profiles and notifications.
- Registration/login/logout and profile editing.
- Password hashing: PBKDF2-HMAC-SHA-256, 600,000 iterations, random salt. Passwords are not stored in plaintext.
- Opaque 256-bit sessions; only SHA-256 token hashes are stored. Cookies are HttpOnly, Secure and SameSite=Lax.
- Same-origin checks and D1-backed registration/login/topic/reply throttles.
- Topic/reply publishing, reactions, notifications and one-to-one private messaging with server-side participant checks.
- Topic/reply reporting and role-protected moderation actions with an audit trail.

## Verified live checks

- `GET /api/health`: database connected.
- `GET /api/forum/categories`: returns 21 active categories.
- `GET /api/forum/topics?limit=20`: returns 14 published demo topics after launch seeding.
- Unauthenticated admin access must remain denied; moderator/admin authorization is enforced server-side.

## Remaining public-launch gates

1. Email verification and account recovery are not implemented.
2. Cloudflare Turnstile is not configured or verified server-side. Existing rate limits and the registration honeypot are useful baselines, not complete bot protection.
3. The production database currently has no real member accounts. The first owner account must be created through the public registration form and explicitly promoted to `admin` before the admin dashboard can be used.
4. Complete browser end-to-end testing is still required for real registration, login/logout, profile editing, topic/reply publishing, likes, notifications, private messaging, reporting and moderation.
5. Add user/message reporting and message moderation workflows before scaling the community.
6. Add accessibility, mobile and performance checks across all forum pages.

## Operational rules

- Never authenticate with demo users; their password verifier is intentionally unusable.
- Never present demo profiles or posts as real community activity.
- Keep Preview and Production D1 databases separate.
- Do not add real secrets, API tokens or passwords to the repository.
- Keep all authorization checks server-side.
