# Cloudflare Pages deployment

This repository is a static HTML site served from the repository root.

## Cloudflare Pages settings
- Production branch: `main`
- Build command: leave empty
- Build output directory: `/` (repository root)
- Root directory: repository root
- Preview deployments: enabled for non-production branches

The `feat/professional-multipage-guide` branch is a review preview only. It must not be merged into `main` until the multi-page guide has been checked. The existing Worker deployment is separate from this Pages project.


## Community preview backend
The community feature is isolated from production:
- D1 database: `leonida-community-preview` (EU jurisdiction).
- Pages binding: `COMMUNITY_DB` configured for preview deployments only.
- Database migration: `migrations/0001_community.sql`.
- API routes are Cloudflare Pages Functions under `functions/api/`.
- Production deployment configuration has no community D1 binding; do not merge to `main` until a separate production database, binding, and release checklist are approved.
