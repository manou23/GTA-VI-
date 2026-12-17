# Cloudflare Pages deployment

This repository is a static HTML site served from the repository root.

## Cloudflare Pages settings
- Production branch: `main`
- Build command: leave empty
- Build output directory: `/` (repository root)
- Root directory: repository root
- Preview deployments: enabled for non-production branches

The `feat/professional-multipage-guide` branch is a review preview only. It must not be merged into `main` until the multi-page guide has been checked. The existing Worker deployment is separate from this Pages project.
