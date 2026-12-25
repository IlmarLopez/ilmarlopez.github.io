# ilmarlopez.com

Personal portfolio of Ilmar Lopez: a static site built with Nuxt 4, Vue 3 and Tailwind CSS 4, with its motion written in CSS and plain DOM code. Live at [ilmarlopez.com](https://ilmarlopez.com); every earlier edition is listed at [/versions](https://ilmarlopez.com/versions).

## Requirements

Node `^22.22.3`, `^24.15.0` or `>=26` (see `engines` in `package.json` and `.nvmrc`).

```bash
npm ci
npx playwright install chromium   # only needed to run the checks
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server on `http://localhost:3000` |
| `npm run typecheck` | Type check |
| `npm run generate` | Builds the static site into `dist/` |
| `npm run preview` | Serves the build |
| `npm run verify` | Runs every check against `dist/` in a real browser |

The "Say hi" form posts to Web3Forms. Copy `.env.example` to `.env` and set `NUXT_PUBLIC_WEB3FORMS_KEY`; it must be there at build time. The checks fake the endpoint and send nothing.

## Checks

`npm run typecheck && npm run generate && npm run verify`

- Suites live in `scripts/verify/`; each also runs alone, for example `npm run verify:sections`.
- They run several at a time. `VERIFY_JOBS=1` runs them one after another.
- `VERIFY_BASE=https://ilmarlopez.com/ node scripts/verify/seo.mjs` runs a suite against a deployed site.

## Layout

| Path | Content |
|---|---|
| `app/` | Components, pages, data and the browser scripts |
| `public/` | Files served as they are, with `_headers` and `_redirects` |
| `scripts/` | Checks, and the generators of the share card and the `/versions` captures |
| `specs/` | Requirements, acceptance criteria and tasks; start at [specs/README.md](specs/README.md) |
| `design.md` | The design system. Change it only with explicit approval |

## Branches and deploys

- Work goes in a `feat/*` branch from `v2`, with a pull request to `v2`. Moving `v2` to `main` is a second pull request.
- Cloudflare Pages builds `main` as production and every other branch as a preview at `<branch>.ilmarlopez-github-io.pages.dev`, with `/` in the branch name written as `-`.
- `release/v1`, the tag `v1.0.0` and `gh-pages` belong to version 1 and are not changed. See [docs/versioning.md](docs/versioning.md).

## Forced dependency versions

`package.json` sets `overrides` for `tar` and `minimatch`, to get their security fixes before the packages that use them move. Drop them once `npm audit` stays clean without them.
