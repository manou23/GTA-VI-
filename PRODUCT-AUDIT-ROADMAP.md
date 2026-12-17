# LEONIDA Product Audit & Execution Plan

Baseline: `feat/professional-multipage-guide` at `22e6aee29469b0c3d4f1729e44640091d6ed8ec7` (2026-12-17).
Working branch: `feat/leonida-product-audit-phase-1`.
Production branch: `main` — out of scope for this plan.

## Product direction

Build LEONIDA as a useful player companion, not a static fan page. The product must help a player discover, plan, track, create, compare, and share. A visual redesign is successful only when it improves those jobs.

## Verified baseline

- The guide is a root-served static HTML/CSS/JS site with Cloudflare Pages Functions and a preview-only D1 binding named `COMMUNITY_DB`.
- There are 12 Arabic RTL content pages and a shared guide shell.
- The current atlas is a named-place directory with a browser-local field journal; it is not a geospatial map and contains no verified coordinates or gameplay POI layer.
- Garage and Style Lab are reference directories, not interactive editors or saved player loadouts.
- Mission and trophy pages contain indexes/checklists; their coverage and completion requirements need entry-by-entry source validation.
- Community beta includes username/password auth, profile, progress sync, posts, likes, comments and reports. It lacks email verification, password recovery, user self-service account deletion/export, direct uploads, human moderation tools and end-to-end browser verification.
- The pause menu is a custom game-inspired navigation layer; it is not an official Rockstar UI.
- Current preview deployment for the merged baseline succeeded: deployment `53875823-ddab-45b0-86d0-6276b409a92f`, commit `22e6aee29469b0c3d4f1729e44640091d6ed8ec7`, with preview D1 binding attached.
- The feature branch is 82 commits ahead of `main`; production has not been changed by this work.

## Confirmed risks and gaps

1. Product utility gap: the atlas, garage, style and community areas are largely reference/content pages, not complete player workflows.
2. Data quality gap: editorial policy is documented, but the data model does not yet enforce source URL, evidence level, verification date, confidence, patch/version, spoiler and correction state per record.
3. Progress integrity gap: browser and account progress synchronization needs conflict semantics, reset behavior, empty-state handling and end-to-end tests across devices. User-entered checkboxes must never be described as platform-verified achievements.
4. Community safety gap: no account recovery/deletion/export flow, moderator tools or full report/appeal workflow. Image URL validation is extension-based and does not establish image safety or availability.
5. Operations gap: auth event/session retention cleanup and rate-limit behavior need review; API endpoints need automated tests for unauthenticated, malformed, oversized, cross-origin and abuse cases.
6. UX/performance gap: duplicated navigation and styling patterns, long page payloads and repeated client-side behaviors need measurement before optimization.
7. Evidence gap: exact locations, prices, unlock conditions, mission outcomes and trophy requirements must not be invented or inferred from promotional screenshots or social clips.

## Execution plan and acceptance gates

### Phase 0 — Stabilize and measure (first)
- Build a route/page inventory and link/script integrity check.
- Add a repeatable local validation command for HTML references, JS syntax, required RTL metadata, duplicate IDs, missing assets and malformed data.
- Add API contract/security tests for auth, progress, posts, comments, likes and reports.
- Review D1 schema/indexes, retention and request limits; document privacy and recovery limitations honestly.
- Establish baseline mobile performance and accessibility checks.
**Gate:** reproducible checks pass; known failures are documented; no production resources changed.

### Phase 1 — Player identity and progress foundation
- Define one canonical progress schema shared by story, trophies, collectibles, activities and completion.
- Add deterministic merge/reset semantics and visible local/cloud sync state.
- Add account export and deletion plan before promoting accounts beyond beta.
- Add profile activity, saved places and personal goals without implying console integration.
**Gate:** local-only, signed-in, offline/reconnect and two-device scenarios pass.

### Phase 2 — Real atlas experience
- Keep the current named-place index as a directory.
- Add a map only from a licensed/official map asset or a properly attributed source; do not redraw guessed borders or invent coordinates.
- Introduce category layers, search, filters, detail drawer, source/evidence status and personal markers.
- Distinguish official map labels, independently cross-checked places, community leads and unverified entries.
**Gate:** every pin has provenance and confidence; no unsupported coordinate is published; map remains usable on mobile.

### Phase 3 — Garage and Style Labs
- Garage: saved vehicle builds, categories, comparison fields only when sourced, favorites and shareable build cards.
- Style: outfit builder/lookbook with character, item slots, reference images, source links and community sharing.
- Clearly label concept/mockup combinations versus verified in-game customization.
**Gate:** saved drafts survive refresh; sharing is accessible; no fictional prices/stats/unlocks.

### Phase 4 — Mission, collectibles and completion intelligence
- Model missions as sourced records with prerequisites, spoiler level, missable flag, walkthrough steps, rewards and last-verified date.
- Separate main story, side content, in-game 100% and platform trophies.
- Add filters and a completion planner based on verified requirements.
**Gate:** every actionable guide entry has a source and evidence label; disputed counts remain explicitly disputed.

### Phase 5 — Community utility and moderation
- Build structured submissions for locations, outfit builds, tips and challenges.
- Add verification states, duplicate detection, user reputation based on accepted contributions (not raw post count), moderation queue, appeals and report handling.
- Add safe image handling only after a storage/validation design is chosen; never mirror creator media without permission.
**Gate:** moderation and privacy controls tested; user-submitted claims are not promoted to verified facts automatically.

### Phase 6 — Visual system and performance polish
- Unify navigation, typography, responsive components and interaction patterns.
- Use game-inspired presentation without copying Rockstar proprietary UI/assets or implying official affiliation.
- Optimize measured bottlenecks: image loading, font loading, script duplication, layout shifts and mobile interaction.
**Gate:** visual regression review plus mobile accessibility/performance checks.

## Working rules

- All work starts from this branch or a dedicated child branch; never commit to `main` directly.
- No production database binding, production secrets, paid service, or destructive migration without explicit approval.
- Every milestone has a preview deployment and an evidence-based verification report.
- No gameplay facts are fabricated. Social/video material is a discovery lead until independently verified.
- Do not merge merely because a deployment is green; product acceptance and functional checks are separate gates.
