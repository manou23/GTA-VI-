# LEONIDA Community — safety, privacy and moderation

## Account model (preview beta)
- Accounts currently use a unique username and a password; no email address is collected.
- Passwords are stored as PBKDF2-SHA-256 hashes with unique random salts. Raw passwords are never written to the database.
- Session identifiers are random, stored only as SHA-256 hashes, and delivered in Secure, HttpOnly, SameSite=Lax cookies.
- Registration and login have IP-based rate limits. Mutating API requests validate the request origin.
- This beta does not yet offer email verification, password-reset email, social login, or account export/deletion UI. Users must keep their password safe. These limitations must be resolved before a broad public launch.
- Progress remains local for signed-out visitors. Signed-in progress is stored per account and can be synced across browsers/devices.
- Progress is private by default. A player must explicitly enable public progress on their profile.

## Community content
- Supported post types: outfit/customization, discovery/secret, and exploration/location.
- The current beta accepts a public HTTPS image URL ending in JPG, JPEG, PNG, or WEBP. It does not upload files or copy images to LEONIDA storage.
- Users should post only images they own or are allowed to share. Do not remove watermarks or repost creator material without permission.
- Do not publish personal information, harassment, threats, hate speech, spam, malware, illegal content, or deceptive claims.
- Story spoilers must be clearly marked in the title/body by the author. Spoiler tagging and automatic filtering are still planned.
- Comments are limited in length and rate. Users can report a post; three distinct reports automatically hide it from the public feed.
- Automatic hiding is a basic safety fallback, not human moderation. A moderator queue, appeal process, account suspension tools, and comment reporting remain required before broad launch.

## Data handling
- The preview database is a dedicated D1 database named `leonida-community-preview` in the EU jurisdiction.
- It is separate from the existing `entertainment-db` database.
- The D1 binding is configured for Cloudflare Pages **preview deployments only**. Production configuration and the `main` branch have not been changed.
- The public profile shows display name, username, platform, bio, and the member's public posts. Progress counts are returned only when the member opts in.
- The service stores account identifiers, password hashes/salts, session hashes, progress records, posts, likes, comments, and reports.
- Retention, deletion, export, and formal privacy terms should be completed before the feature is promoted to production.

## Before production
1. Add verified email or a supported OAuth provider, password reset, account deletion/export, and stronger abuse prevention.
2. Add image uploads through a controlled object store, image validation, size limits, and moderation.
3. Add a moderator dashboard, audit log, appeals, comment reports, spoiler controls, and block/mute.
4. Configure a separate production D1 database and production binding only after explicit release approval.
5. Run browser end-to-end tests for registration, login, session expiry, progress sync, posting, comments, likes, reporting, and mobile layout.
