# LEONIDA deployment

This project is a free static Vite site hosted on Cloudflare Pages.

## Production configuration
- Git repository: `manou23/GTA-VI-`
- Production branch: `main`
- Build command: `npm run build`
- Build output directory: `dist`
- Framework: Vite
- No paid APIs or paid build services are required.

## Pages included in the production build
- `/` — home
- `/guides.html` — searchable evidence-backed guide library
- `/discoveries.html` — offline-first player field journal

GitHub Actions validates JavaScript syntax, runs the Vite production build, and asserts that all three HTML entry points exist in `dist`.

## Data and privacy boundaries
The player field journal uses browser localStorage and JSON import/export. It is not a cloud account, does not synchronize across devices, and is not publicly shared. A public community service must not be advertised until authentication, server-side persistence, abuse prevention, and moderation are implemented and tested.
