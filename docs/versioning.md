# Versioning

Any visitor can see every edition of the portfolio; the latest one is at `ilmarlopez.com`. The requirements are RV-01 to RV-08 in [spec 001](../specs/001-site/spec.md). This is the current process, on Cloudflare Pages.

## Current state

| Version | Code | Address |
|---|---|---|
| v2, current | `main` | `ilmarlopez.com` and `www.ilmarlopez.com` |
| v1, archived | `release/v1`, tag `v1.0.0` | `v1.ilmarlopez.com` |

There is one Cloudflare Pages project per address. The tag `v2.0.0` marks the launch of v2 (2026-11-24) `v2.1.0` (2026-12-25) what was added after it, and `v2.1.1` (2026-12-25) the small fixes of a design audit; `main` moves on between tags.

## Rules

- Nothing goes straight into `main`: `feat/*` from `v2`, a pull request to `v2`, and a pull request from `v2` to `main`.
- `release/*` and tags are read-only. No `push --force` and no history rewriting.
- Ilmar creates the tags.
- Archived versions are not updated: their `/versions` lists only the ones that existed then.

## Publishing a v3

1. Ilmar tags the final state of v2 on `main` (for example `v2.2.0`; `v2.0.0`, `v2.1.0` and `v2.1.1` exist).
2. Create the branch `release/v2` from that tag.
3. In Cloudflare Pages, create a project for `release/v2` with the same settings as the v2 one (command `npm run generate`, folder `dist`, the Node version in `.nvmrc` and the variable `NUXT_PUBLIC_WEB3FORMS_KEY`).
4. Add the domain `v2.ilmarlopez.com` to it and check that it answers over HTTPS.
5. In `app/data/versions.ts`, add v3 as `current` and turn v2 into `archived` with `https://v2.ilmarlopez.com`.
6. Generate the capture of v3 with `npm run generate && node scripts/versions/capture.mjs`. The script takes v2's capture from the freshly built site: change it so that it keeps that one and captures v3.
7. Pull request to `v2` (or to the v3 working branch), then to `main`.
8. Ilmar creates the tag `v3.0.0`.

Steps 3 and 4 are done in the Cloudflare dashboard. Those settings are not in the repo, so compare them with the v2 project before creating the new one.

## Environment variables

`NUXT_PUBLIC_WEB3FORMS_KEY` is set on each Cloudflare Pages project (production and previews). The site is static, so the key has to be present at build time. `.env.example` lists it empty.
