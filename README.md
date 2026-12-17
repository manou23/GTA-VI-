# LEONIDA — GTA VI Arabic Field Guide

A multi-page, Arabic-first (RTL), responsive community guide for Grand Theft Auto VI.

## Pages
- `index.html` — editorial home and guide overview
- `map.html` — Leonida's six-region atlas
- `missions.html` — story, side missions, objectives and spoiler-aware mission index
- `garage.html` — vehicle categories and garage reference
- `weapons.html` — weapon categories and combat reference
- `money.html` — money, banking, robberies and property reference
- `collectibles.html` — collectibles, hidden items and secrets index
- `completion.html` — 100% completion hub and local checklist
- `style.html` — clothing, footwear, hair, tattoos and accessories
- `trophies.html` — local completion tracker
- `activities.html` — open-world activities, exploration, wildlife and collectibles
- `characters.html` — character and relationship index

## Shared system
- `guide.css` — shared visual system and responsive layout for dedicated pages
- `guide.js` — mobile navigation, search filtering and local progress persistence
- `EDITORIAL-STANDARD.md` — evidence labels, sourcing rules, corrections and required fields
- `styles.css` / `app.js` — homepage visual system and interactions

## Run locally
Open `index.html` in a browser or serve the repository root with any static web server. No build step or API key is required.

## Deploy
Static site. Cloudflare Pages settings:
- Production branch: `main`
- Build command: none
- Build output directory: `/` (repository root)

## Accuracy policy
This is an independent fan project, not affiliated with Rockstar Games or Take-Two Interactive. Do not present speculative locations, coordinates, mission outcomes, item unlock conditions, vehicle stats, or trophy requirements as confirmed. The region atlas is descriptive, not a precise in-game map. Keep spoilers clearly labelled. Distinguish official information, multi-source community reporting, and unverified claims.

## Progress and privacy
The trophy checklist stores progress in the visitor's browser using localStorage. It does not sync between devices and does not require an account.

## Media
The guide prioritizes Rockstar's official GTA VI Media Library for screenshots, trailers, artwork, and the printable Leonida map. Official assets remain the property of Rockstar Games; link to source material and verify applicable usage terms before mirroring or redistributing. Creator videos are discovery references only unless reuse permission is documented.

## Source and verification standard
- Official baseline: [Rockstar Games — Grand Theft Auto VI](https://www.rockstargames.com/VI).
- Character biographies and Leonida setting descriptions are attributed to Rockstar's published materials.
- Vehicle examples currently shown are limited to named models/features documented by [PlayStation's GTA VI page](https://www.playstation.com/en-us/games/grand-theft-auto-vi/) and the [Rockstar Store](https://store.rockstargames.com/game/buy-gta-vi).
- Mission walkthroughs are secondary editorial sources, not Rockstar-authored lists. Mission totals vary by counting method; do not label a community count as official.
- Before adding a collectible, unlock condition, trophy requirement, exact location, price, or performance statistic, cross-check it against at least two reliable sources or direct in-game evidence. Record the source and last-checked date.
- Separate confirmed facts, multi-source community reports, and unverified claims. Add spoiler warnings before story details.


## Community and player accounts (preview)
- `community.html`: username/password accounts, player profile, feed for outfits/discoveries/exploration, comments, likes, and reports.
- `missions.html` and `trophies.html`: per-item progress tracking. Signed-in progress syncs to the account; signed-out progress remains local.
- `player.html?u=<username>`: public profile. Progress counts are private unless the player opts in.
- Cloudflare Pages Functions live under `functions/api/`.
- D1 schema: `migrations/0001_community.sql`.
- Preview-only setup and current limitations: `COMMUNITY-POLICY.md`.

The preview beta does not yet support email verification, password recovery, OAuth, direct image uploads, or human moderation tools. Do not treat it as production-ready until those controls are implemented.
