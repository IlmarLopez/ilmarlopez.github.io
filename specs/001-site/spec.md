# Spec 001: ilmarlopez.com v2

| | |
|---|---|
| Status | Approved by Ilmar (Phase 1, 2026-11-24). v2 is launched. This text describes the site as it is on 2026-12-24 |
| Visual source of truth | [`design.md`](../../design.md) with [`tokens.css`](../../app/assets/css/tokens.css) and [`base.css`](../../app/assets/css/base.css) ("Depth Is Time") |
| Related | [motion](animations.md) · [plan](plan.md) · [tasks](tasks.md) · [evidence](measurements.md) · [spec 002](../002-features/spec.md) (features added after launch) |
| Site language | English |

**Precedence.** For anything visual, `design.md` and the tokens win over this spec, and the conflict is recorded in section 10. Where spec 002 disagrees with this one, 002 is newer and wins. The Hallmark Floor is not negotiable.

---

## 0. Current state

- v2 is live at `ilmarlopez.com` and `www.ilmarlopez.com`, built from `main` on Cloudflare Pages (since 2026-12-22). The tag `v2.0.0` dates from 2026-11-24.
- v1 is live at `v1.ilmarlopez.com`, built from `release/v1`. It is not changed, with two exceptions Ilmar approved: commit `38b07f9` (2026-12-24) removed the location and other metadata from its two photos, and commit `90170ad` (2026-12-29) added `X-Robots-Tag: noindex`, so search shows the current site. The tag `v1.0.0` stays at `1c0814b`.
- Work goes `feat/*` → `v2` → `main`. Ilmar approves merges to `main`.
- Stack: Nuxt 4.7.0 and Tailwind CSS 4.3.5, static output. Motion is CSS plus plain DOM code in client plugins, with a 2D canvas for the hero lines and the About portrait. GSAP and Lenis are not installed.
- Kept assets: `public/files/Ilmar-Lopez-CV.pdf`. The icon is the "IL" monogram: `public/favicon.svg`, from which `scripts/og/icon.mjs` draws `favicon.ico` and `apple-touch-icon.png`. The two original photos (`me.jpg`, `me_v1.jpg`) left `main` and `v2` on 2026-12-24: unused, and they carried the location where they were taken.

**Specified here but not built** (details in [tasks](tasks.md)):

| What | Where | Task |
|---|---|---|
| Hero entrance, plane arrival, Work panel fade, block reveal | M-01, M-03, M-09, M-15 | T-51, T-53, T-54, T-58 |
| CV menu for several languages | RF-11, AC-08 | T-39 |
| `Permissions-Policy` header | RNF-10 | T-47 |
| `verify:keyboard` suite | AC-04 | T-64 |

---

## 1. Summary and objectives

A one-page portfolio (plus `/versions` and a 404) of an engineer, which shows the work it describes: depth is time. The newest role stands in front, and scrolling flies the camera back through the roles that built it, each on a card with its duration and its place on a time chart. Minimal, light and dark, one accent.

| ID | Objective | How it is measured |
|---|---|---|
| O-1 | Mobile Lighthouse ≥ 95 in Performance, Accessibility, Best Practices and SEO on `/` and `/versions` | Default mobile throttling, median of 5 runs, on a preview and on production. Previews are `noindex`, so judge SEO on production or locally |
| O-2 | LCP < 1.5 s, CLS < 0.05, INP < 200 ms | Lighthouse (LCP, CLS, TBT as a proxy) and `web-vitals` with real interactions through Playwright (INP) |
| O-3 | Initial JS of the home ≤ 120 KB gzip | Sum of the gzip size of the scripts requested before any scroll or interaction |
| O-4 | Every route ships as HTML with real content | Inspect `dist/index.html`, `dist/versions.html` and `dist/404.html` |
| O-5 | Fidelity to the Hallmark design | `/hallmark audit app/` with no `FAIL`; `sloplint --render` with 0 FAIL, 0 REFLEX and 0 WARN |
| O-6 | WCAG 2.2 AA | axe-core with no serious or critical violations in both themes, plus manual review |
| O-7 | Public versioning | `v1.ilmarlopez.com` serves v1 permanently; `/versions` lists v1 and v2; the process for v3 is documented |

**Non-goals**

- CMS, blog, interface i18n (English only), server functions, forms with our own backend.
- Active analytics in 2.0 (Q7).
- Employers' projects, systems or internal tools (private code).
- Facebook and Twitch (removed since v1). WhatsApp was too, and is back in spec 002.
- A shader or WebGL background (`design.md` allows one "wow" effect per section).
- A visual direction other than the one in `design.md`.
- Changing `release/v1` or any tag.

---

## 2. Users and jobs to be done

| User | Job | Path through the site |
|---|---|---|
| Recruiter | In under 30 s, learn who this is, where they work and which stack they use, and take the CV | Hero (name, role, "View CV") → Experience → Tools |
| Tech lead | Judge technical depth and judgment | Hero and the flight through Experience → Selected work (public repos) → Tools → "This portfolio" and its code |
| Freelance client | Get in touch without friction | "Say hi" (hero and Contact) → `me@ilmarlopez.com` |

---

## 3. Functional requirements

**Home order:** Nav · Hero and Experience (the flight) · About · Selected work · Tools · Contact · Footer. Routes: `/`, `/versions`, 404.

### RF-01 Routes

Three prerendered pages with real content: `/`, `/versions` and `404.html`.

### RF-02 Nav

- Sticky, `paper` background, 1 px bottom rule. Wordmark "Ilmar Lopez" on the left. On the right: Experience, Work, Tools, Contact, the command key (spec 002), the three palette dots (spec 002) and the theme switch. The section links are `/#experience` and so on, so they work from `/versions` and the 404.
- At ≤ 60rem the section links are hidden. The command key shows only with a fine pointer and scripts, from 40rem.
- A "Skip to content" link to `#main` is the first Tab stop and shows only on focus.
- **With JS it marks the section on screen:** `aria-current="location"` on its link and a coral line that slides between links (M-17).
  - The section on screen is the last one whose top passed 45 % of the window height. "Experience" lights when the flight passes p = 0.12 (without the flight, when its heading passes that line). About has no link, so nothing lights. At the end of the page, Contact lights.
  - **A click in the nav wins until the visitor scrolls on their own**, because in a tall window the page cannot bring the section up to the line and the click would seem to do nothing.
- **The page answers on arrival (M-20):** when the glide from a click on Work, Tools or Contact stops, that section's heading gets a coral line under the word that draws, holds and fades (1.9 s in all).
  - It repeats when the visitor presses the link of the section already on screen, and it also plays when the page is opened at `/#work`, `/#tools` or `/#contact`.
  - There is no mark if the visitor takes over the scroll before the glide stops, and none on Experience, whose answer is the camera flying.
  - The line is out of the flow: the page at rest does not change size. Without JS there is no mark.

### RF-03 Hero

- `h1` "Hi, I’m Ilmar Lopez." with a coral period. Line-by-line entrance: M-01, **not built** (T-51).
- Sentence "Senior engineer at Stori, building serverless APIs in Go and Python."
- Actions "Say hi" (primary) and "View CV" (secondary, outline; see RF-11).
- Heading, sentence and actions are visible at 1280×800 without scrolling. No emoji.
- It is the front plane of the flight (RF-04): once the camera moves on, its actions can no longer take focus.

### RF-04 The "Depth is time" flight

The hero and Experience form one journey (`.journey`).

- **Static first:** the hero, then the roles as a readable list under a visible "Experience." `h2`.
- With JS and no reduced motion, the `flight` class (set by the boot script in `<head>` before the first paint, so the first view does not jump) turns it into a CSS 3D scene as `design.md` describes: a 480svh runway with a sticky viewport (`perspective` 1100px; 900px at ≤ 40rem), the hero and 4 role planes 820px apart in depth. No WebGL. Behind the planes, an optional 2D canvas draws the "Profundidad" lines (spec 002).
- Scroll sets `--x --y --z --o --po` on each plane. The camera dwells briefly on each and eases toward the scroll with about 90 ms of smoothing (M-02). Plane arrival on load: M-03, **not built** (T-53).
- A depth ruler at the bottom (`aria-hidden`) shows Now · Stori · Home & Media · California Web · UTT with a coral fill. At ≤ 40rem the labels Home & Media and California Web are hidden.
- On a phone the cards behind the hero sit in the band between the nav and the hero text, at an offset solved from the perspective.
- **Only the front plane receives pointer and focus.** The links on the other planes leave the tab order but stay in the DOM for screen readers.
- The script is plain DOM code (`journey.client.ts`) and hydrates no components.
- **Fallbacks:** if the JS bundle does not start within 8 s, the boot script removes `js` and `flight`, leaving the page as without scripts: the role list and all 3 projects open (otherwise a network failure would leave only the hero and 480svh of nothing, with projects 2 to 4 unreachable). If the bundle arrives late, the plugin restores `js`. If mounting the camera fails, the plugin removes `flight`.
- **Anchor:** the `h2` "Experience." has `id="experience"`. In the list it is the natural target. In flight it is kept for screen readers, pinned at the top of the viewport with a `scroll-margin-top` that makes a router scroll to it move nothing; the camera goes to the first role by itself.
- **Contrast:** planes still ahead of the camera dim with depth (`--o` 0.7, 0.4 and 0.1 at one, two and three planes away), except the first role, which keeps full ink. Their text does not reach 4.5:1 in that state. This comes from the approved design, and the same information is at full ink when the plane arrives and in the reduced-motion list. `verify:a11y` measures both cases and excludes only those planes (R12).

### RF-05 About

- Heading "About." with two paragraphs from `app/data/profile.ts`, two phrases in bold.
- The words are on the left and the **code portrait** on the right; stacked at ≤ 60rem.
- The photo is `me_v3-cut.webp` (800×1000, no background, no metadata) with `width`, `height` and `loading="lazy"`.
- The portrait's behavior is specified by AC-149 to AC-153 and AC-157 in [spec 002](../002-features/spec.md).

### RF-06 Experience

Four roles from `app/data/experience.ts`, typed `Role { id, name, short, mark, role, summary?, state: 'active' | 'ended' | 'education', from?, to?: 'YYYY-MM' | 'now', url? }`:

| Company | Role | Period | State |
|---|---|---|---|
| Stori Card | Senior Software Engineer | Oct 2021 to now | active, `url` `https://www.storicard.com/` |
| Home & Media Products | Full Stack Developer and Technical Lead | Sep 2017 to Oct 2021 | ended |
| California Web Design | Frontend Developer | Apr 2017 to Jul 2017 | ended |
| Universidad Tecnológica de Tijuana | Information Technology Engineering | no dates | education |

- **Card ("drawing sheet"):** monogram, name, role and state ("Active" with the one coral dot on the page that means live, "Ended", "Education"); summary; a readout with **Period** and **Duration**; and a time chart.
- Duration is computed from the dates, counting the first and last month (5 years 2 months for Stori in November 2026). It counts from 0 once when the plane arrives (M-18); screen readers get only the final value. The first card is complete from the first frame and does not count (spec 002).
- The chart has one row per dated role on a shared scale (January 2017 to today), newest first, with the card's role in ink and bold and the others grey, a coral line for today, a line per January and years labelled every 2 (every 3 on a phone) (M-19).
- Only the active role's name links out (`target="_blank"`, `rel="noopener"`). UTT has no dates, so no readout and no chart.
- **Progressive enhancement:** without JS (or with reduced motion) the roles are a list with period and duration as static text. The script builds the chart and the count.

### RF-07 Selected work

- An inspector of 3 projects (`app/data/projects.ts`): 01 FormsNexus (in design), 02 Self-hosted analytics on AWS, 03 This portfolio.
- ARIA tabs pattern: arrows, Home and End, roving `tabindex`.
- Each project shows its stack of layers in 3D and links to its public repo. One still in design has no link, says so, and its stack is drawn in outline (AC-170, spec 002).
- **Required progressive enhancement:** without JS all 3 projects are a readable list and the decorative stack is open (B2).
- The stack is sized from its stage width (container units) so the diamond, the guide and the widest label always fit. `--tag` holds the width of the widest label and is updated if a longer label appears.

### RF-08 Tools

The path of a request on AWS infrastructure in four steps (APIs, Compute, Workflows, Data, with a few examples each), a sentence about how it is built, the frontend tools and "Spanish, native. English, technical.". Data in `app/data/tools.ts`; see spec 002, AC-172.

### RF-09 Contact

- The closing: a graphite field with the heading "Contact." (sized like the other headings), the question "Have something to build?", a `mailto:me@ilmarlopez.com` link, a "Say hi" button and links.
- The links start with "CV" and "PDF, 1 page" (RF-11), followed by GitHub `https://github.com/IlmarLopez`, LinkedIn `https://www.linkedin.com/in/ilmarlopez`, DEV `https://dev.to/ilmarlopez` and CodePen `https://codepen.io/ilmarlopez`. Data in `app/data/socials.ts`.

### RF-10 "Say hi"

- A native `<dialog>` laid out as a conversation: it asks for the name, the message and the email, in that order, and each question is the label of its answer. Three quick answers write the message in one tap (AC-167, spec 002). A field says something under it only when it has a problem.
- Two ways out: "Send email" (the accent button) and "Send on WhatsApp", which opens `wa.me/526647291355` with the name and the message written and needs no address (AC-166, spec 002).
- Sends JSON by `POST` to `https://api.web3forms.com/submit` with `access_key` = `runtimeConfig.public.web3formsKey` (from `NUXT_PUBLIC_WEB3FORMS_KEY`), a hidden honeypot (`botcheck`) and `subject`.
- States: idle, sending, success (`role="status"`), error (keeps the data and offers the `mailto`). All but idle are a conversation that takes the form's place (AC-174 to AC-178, spec 002).
- Validation with `aria-invalid` and messages linked by `aria-describedby`.
- Focus is trapped in the dialog, Esc closes it and focus returns to the trigger.
- Without the key (local development) Send is disabled and the `mailto` is shown. Without JS the "Say hi" buttons are `mailto:` links, which JS enhances. If the dialog's code does not load, the click falls back to the `mailto`.
- The Web3Forms key is public by design and is never written in the code.
- **Design:** the dialog arrives from behind; on Send the form recedes toward the vanishing point and the conversation comes forward (M-12); a coral progress line runs along the top edge while sending. Questions are bubbles on the left, answers on the right with a reserved line for the error and a control of 48px or more; the focus ring is ink; there is no Cancel button (the close control and Esc do it); error text uses `--color-error-text`. On a phone it is a sheet from the bottom edge that rides above the keyboard (`--kb` and `--vvh` from `visualViewport`).

### RF-11 CV

- Data in `app/data/cv.ts`: `[{ lang: 'en', label: 'English', href: '/files/Ilmar-Lopez-CV.pdf', detail: 'PDF, 1 page' }]`. `detail` is the small print of the Contact link, per entry.
- The hero's "View CV" and Contact's "CV · PDF, 1 page" use the same entry.
- With one entry they are direct links; with more they open a menu, and adding a language needs only a new entry. **The menu is not built** (T-39): only the first entry is read.
- **No `download` attribute: the PDF opens in a new tab** (`target="_blank"`, `rel="noopener"`), so "View CV" describes what happens (Q2).
- `public/_redirects` sends `/files/cv-en.pdf` with a 301 to `/files/Ilmar-Lopez-CV.pdf`, so published links keep working.

### RF-12 Theme

- Light/dark through `data-theme` on `<html>`. With nothing saved it follows `prefers-color-scheme`. The choice persists in `localStorage`.
- An inline script in `<head>` applies the theme and the `js` class before the first paint (no flash).
- The switch label is resolved by CSS (two texts, one visible) to avoid a hydration mismatch. Without JS the switch is not offered.
- Includes `color-scheme` and a `<meta name="theme-color">` per scheme. With a saved theme both metas carry its color. The set of tags never changes, only `content`, because Unhead reverts outside changes on hydration and does not reconcile going from two tags to one.
- The change opens in a circle from the control, 500 ms (M-07); instant with the keyboard, with reduced motion and without View Transitions.
- Accent palettes: spec 002 (AC-138 to AC-142) and `design.md`.

### RF-13 Command palette

- ⌘K / Ctrl+K opens a modal dialog with local search (no library). The nav key and the footer also open it (Q6).
- Commands: *Navigate* (Top, Experience, Work, Tools, Contact, All versions), *Actions* (Say hi, View CV, Copy email, Toggle theme and the three accents), *Links* (GitHub, LinkedIn, DEV, CodePen, Version 1 archived).
- ARIA combobox + listbox, arrows, Enter, Esc. Its code loads on first use. Nothing in it is animated (M-13). Further criteria: AC-143 to AC-147 in spec 002.

### RF-14 Footer

A graphite field (`--color-field`) with the wordmark, "All versions" (`/versions`), "Version 1, archived" (`https://v1.ilmarlopez.com`), "Commands ⌘K" (only with a fine pointer and JS) and "Version 2, 2026".

### RF-15 `/versions`

A timeline, newest first, from `app/data/versions.ts`. Each version shows its number, stack, capture, link, "Current" or "Archived" as text (no decorative status dots) and its date when known. Entries: v2 (current, December 2026) and v1 (archived, Nuxt 3 + Tailwind CSS 3, no date).

### RF-16 404

`app/error.vue` with a heading, one sentence and a "Back home" button. Prerendered into `404.html` (`experimental.prerenderErrorPages`). `noindex`.

### RF-17 Page transitions

`experimental.viewTransition: true` between `/`, `/versions` and the 404. Nav and footer are named elements and are not animated; only the content of `main` changes (M-14). If no shared element adds value, none is invented. Today only the nav is named, so the footer fades with the page.

### RF-18 SEO

- `/` and `/versions` each have `title`, `description`, canonical, Open Graph and Twitter Card (`useHead`, built in `app/utils/seo.ts`). The 404 has a title and `noindex`, and no canonical.
- A static 1200×630 share card, `public/og.png`, drawn by `scripts/og/card.mjs`: graphite field, the name, "Go · Python · AWS" and the portrait written in code.
- The site is named in a JSON-LD `WebSite` on `/`, with "Ilmar López" as the other spelling (AC-169, spec 002). No `og:site_name`: a chat preview would say the name twice.
- JSON-LD `Person` on `/`: `name`, `alternateName`, `jobTitle` "Senior Software Engineer", `worksFor` (`Organization`, only `name` "Stori"), `url`, `image` (`/img/hero/me_v3-code.webp`, the square portrait written in code, drawn by `scripts/og/photo.mjs`), `sameAs` (the 4 profiles), `email`, `knowsLanguage` (`es`, `en`) and `alumniOf` (Universidad Tecnológica de Tijuana).
- Static `public/sitemap.xml` (2 URLs) and `public/robots.txt` with a `Sitemap` line.

### RF-19 No v1 leftovers

No Countly, no `plugins/axios.ts`, no reference to `api.ilmarlopez.com`. No analytics and no cookies.

### RF-20 Scroll

Native scroll. Nav anchors glide with `scroll-behavior: smooth` only under `prefers-reduced-motion: no-preference`, offset for the sticky nav (`scroll-padding-top` 96px). In flight, the "Experience" link goes to the moment the first role faces the camera. Lenis is not included (Q5).

---

## 4. Design system

`design.md`, `tokens.css` and `base.css` hold the values. This section keeps only the rules.

### 4.1 Color

- Values: the token and palette tables in [`design.md`](../../design.md) and [`tokens.css`](../../app/assets/css/tokens.css), which also has `--color-field-ink` and `--color-field-muted` (B3). All OKLCH.
- One accent is the only signal. Each color is defined once with `light-dark()`.
- A palette changes only the accent, the text on it, the focus ring and `--scene-soft-top`.
- `--color-error-text` and `--color-muted` must reach 4.5:1 on `paper` in both themes.
- `--scene-soft-side`, `--color-error` and `--color-success` are not used and do not exist.

### 4.2 Type

- Display: **Rethink Sans** (600, 700). Body: **Hanken Grotesk** (400 to 600). Two families, self-hosted by `@nuxt/fonts` (Fontsource, `latin` subset, `font-display: swap`) from `/_nuxt/fonts/`. Only Rethink Sans 700 is preloaded.
- Scale: the `--text-*` tokens. The hero name size is bound by AC-109 (spec 002).
- Body `line-height` 1.55. `h1`: weight 700, `line-height` 1, `--tracking-h1` (−0.04em, which wins over the −0.02em display tracking), max 12ch. `h2`: 700, 1.02, −0.035em, max 12ch. Row and project titles −0.02em.
- Labels, captions and table headers: body face, one size smaller, no caps and no tracking (Floor 9).

### 4.3 Spacing, layout and shape

- Space, container, gutter, column gap, section gaps and z-index: the variables in `tokens.css`. The container is 1440px; wider screens grow the margins, not the measure.
- Home sections are a 4fr/8fr grid. Work is stacked, About is two halves, Contact is the full-width closing, and the hero is a full-width plane of the flight. Tracks with images or 3D use `minmax(0, 1fr)`.
- Radius 4px (cards, tiles, inputs) and 999px pill (buttons, switch). Rules 1px. **No shadows.**
- One filled primary button: ink (accent on hover), or accent on the graphite field. Secondary is outline.
- Breakpoints: 70rem (Tools in 2 columns), 60rem (one column, nav without links, Work stack sized to its stage), 40rem (full-width buttons, Tools in 1 column).

### 4.4 Durations and easings

The `--dur-*` and `--ease-*` tokens: micro 120 ms, short 220 ms, long 420 ms, stack 700 ms (illustrative moments), reveal 500 ms (a change of colors).

### 4.5 Tailwind v4 mapping

1. `--color-*`, `--font-*`, the text scale, radii, easings and breakpoints live in `@theme static`, because plain CSS uses them too. `--color-*: initial` removes Tailwind's palette, so `bg-red-500` does not compile.
2. **No `--spacing-<name>`.** `--space-*` are plain `:root` variables, used as `p-(--space-md)`.
3. `--dur-*` also live in `:root`: `duration-(--dur-short)`.
4. Dark mode: `light-dark()` plus `color-scheme`, so the switch and the system preference resolve the same way (B1).
5. The page wrapper is `.site-container`, not Tailwind's `container` (B4).
6. `base.css` is imported in `@layer base`. `tokens.css` is unlayered, so responsive overrides of its variables must live there.
7. `--breakpoint-sm/md/lg` are 40/60/70rem. The design is desktop-first with `max-width` and Tailwind's `max-*` uses `<`, so the exact edge differs by 1px; tests avoid it.
8. The flight, the cards and the Work inspector use `<style scoped>` with tokens; layout and type use utilities. No literal color, spacing or font outside the tokens (including `bg-[#hex]`).
9. `--font-outlier` is not ported.

---

## 5. Motion principles

Motion exists to orient, give feedback or show a relationship. It is CSS and plain DOM code, moves only `transform` and `opacity` (the exceptions are listed), never blocks input, and reduces to less and softer under reduced motion, with all content visible without JS.

The principles, the table of every animation (M-01 to M-25) and the review process are in **[animations.md](animations.md)**. It is part of this spec.

---

## 6. Non-functional requirements

| ID | Requirement | Verification |
|---|---|---|
| **RNF-01** | Mobile Lighthouse ≥ 95 in the 4 categories on `/` and `/versions` | O-1 |
| **RNF-02** | LCP < 1.5 s, CLS < 0.05, INP < 200 ms. "4G" means Lighthouse's default mobile throttling (simulated Slow 4G), stricter than real 4G | O-2 |
| **RNF-03** | Initial JS of `/` ≤ 120 KB gzip. Work, dialog and palette chunks are not requested before their trigger | O-3 |
| **RNF-04** | Images in AVIF/WebP with explicit `width` and `height`. No photo is published at its camera size or with camera metadata | AC-14 |
| **RNF-05** | WCAG 2.2 AA: contrast; focus visible and not hidden by the sticky nav (2.4.11); targets ≥ 24×24 (2.5.8); one `h1` per page; the flight has a text alternative (roles are DOM text, the ruler is `aria-hidden`); focus only on the front plane; `NuxtRouteAnnouncer` on client navigation | AC-15 |
| **RNF-06** | SEO: meta, Open Graph, JSON-LD, sitemap and robots | AC-16 |
| **RNF-07** | Works without JS: content readable, critical actions degrade to links | AC-02 |
| **RNF-08** | Evergreen browsers (last 2 versions of Chrome, Safari, Firefox and Edge). View Transitions, `@starting-style` and `light-dark()` degrade to no animation or an equivalent value, without errors | AC-20 |
| **RNF-09** | Privacy: no cookies or analytics; self-hosted fonts; the only third-party request at runtime is the Web3Forms submission | AC-24 |
| **RNF-10** | Headers in `public/_headers`: immutable cache on `/_nuxt/*`, `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy`. Today the file sets the cache, Cloudflare adds the next two, and **`Permissions-Policy` is missing** (T-47). A strict CSP is optional: it needs a build-time hash for the inline theme script and `connect-src https://api.web3forms.com` | AC-25 |
| **RNF-11** | Tooling: Node `^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0` (`.nvmrc` and `engines`), strict TypeScript with a typecheck script. TypeScript is pinned to `~5.9.3`: 7.x no longer ships `lib/typescript.js`, which `vue-tsc` needs | Plan |
| **RNF-12** | `ssr: true` always and `nuxt generate` | AC-01 |

---

## 7. Versioning

Any visitor can see v1, v2 and every later version. The current procedure is in [`docs/versioning.md`](../../docs/versioning.md).

| ID | Requirement |
|---|---|
| **RV-01 v1 frozen** | Tag `v1.0.0` and branch `release/v1` are not touched. v1 has its own Cloudflare Pages project on `release/v1` at `v1.ilmarlopez.com`, with no previews (`yarn generate`, output `dist`) |
| **RV-02 Archive notice** | None: v1 is not touched, and `/versions` and the v2 footer already link to it (Q8) |
| **RV-03 Developing v2** | `feat/*` from `v2`, pull request to `v2`, then a pull request to `main`. Cloudflare Pages builds `main` as production and every other branch as a preview |
| **RV-04 Launch** | Done, run by Ilmar. Rules that still apply to DNS changes: **never touch MX, TXT (SPF/DKIM/DMARC) or other `privateemail.com` records**, take a `dig` snapshot before and after, keep a rollback, and Ilmar creates the tags. Outstanding: GitHub Pages is still enabled on the repo (disabling it is Ilmar's call). The original Netlify steps are superseded by Cloudflare Pages |
| **RV-05 `/versions`** | Data in `app/data/versions.ts`, type `Version { id, label, status: 'current' \| 'archived', date: string \| null, stack, url, screenshot: { src, width, height, alt } }`. Captures are 1440×900, light theme, WebP, in `public/img/versions/`, made by `scripts/versions/capture.mjs`. A stack and the "This portfolio" card claim only technologies in that edition's `package.json` (AC-24) |
| **RV-06 Process for v3** | Documented in `docs/versioning.md`: Ilmar tags the final v2 state on `main`; create `release/v2` from it; create a Pages project for it with v2's settings; give it `v2.ilmarlopez.com`; in `versions.ts` add v3 and archive v2 with its URL; Ilmar creates `v3.0.0`. Archived sites are not updated, so their `/versions` lists only the versions that existed then |
| **RV-07 Guardrails** | No direct commits to `main`; `release/*` and tags are read-only; no `push --force` or history rewriting; the agent creates no tags. Recommended: Ilmar enables GitHub rulesets for `main`, `release/*` and tags |
| **RV-08 Environment variables** | `NUXT_PUBLIC_WEB3FORMS_KEY` is set in each Cloudflare Pages project, production and previews. The site is static, so the key must be present **at build time**. `.env.example` lists it empty |

---

## 8. Architecture

### 8.1 Stack decisions

| Topic | Decision | Why |
|---|---|---|
| Nuxt | 4.7.0 | Requires the Node range in RNF-11 |
| Rendering | `ssr: true` + `nuxt generate` | Avoids v1's mistake |
| Tailwind | v4 through `@tailwindcss/vite` in `vite.plugins` | Official guide |
| GSAP | Not installed (Q11) | CSS covers the Work stack |
| Lenis | Not included (Q5) | The flight already smooths the scroll; a second layer would feel late |
| `motion-v`, shader/WebGL, `@nuxtjs/seo`, `@nuxt/content`, `NuxtIsland` | Not used | Nothing needs them. `hydrate-never` replaces islands; content is small typed data in `app/data/*.ts` |
| Canvas | 2D only, for the hero lines and the About portrait | No dependency |
| Sitemap | Static file | A module is not worth it for 2 routes |

### 8.2 Configuration

[`nuxt.config.ts`](../../nuxt.config.ts) is the reference. Decisions behind it:

- `prerender` is top-level (`nitro.prerender.{routes,ignore,crawlLinks}` is deprecated), with `crawlLinks` and routes `/` and `/versions`. `nuxt generate` emits `404.html` by itself.
- `viewTransition: true`, not `'always'`, so it respects reduced motion.
- `prerenderErrorPages`, or `404.html` would be an empty shell.
- Nitro preset `static`, output `dist`, `autoSubfolderIndex: false`: `/versions` is `versions.html`, so the host does not redirect it to `/versions/`.
- Redirects and headers are in `public/_redirects` and `public/_headers`, the files the host reads and `verify:redirects` tests. There is no catch-all rule and no `!` line.

### 8.3 Folder structure

```
app/
  app.vue · error.vue · layouts/default.vue
  pages/         index.vue · versions.vue
  assets/css/    main.css · tokens.css · base.css
  components/
    layout/      SiteNav · SiteFooter · ThemeSwitch · PaletteSwitch
    journey/     JourneyFlight · HeroCopy · RoleCard · RoleTimeline · DepthRuler
    sections/    PageSection · AboutSection · WorkSection · WorkInspector · WorkStack · ToolsSection · ContactSection
    dialogs/     HiDialog · HiField · CommandPalette
    pages/       LostPage
    ui/          BaseButton · TextLink · CvLink
  composables/   useShellHead · useTheme · usePalette · useHiDialog · useCommandPalette
  data/          profile · experience · projects · tools · socials · cv · versions · commands
  plugins/       actions · journey · nav · scene · closing · portrait · command-palette · page-transition (.client.ts)
  utils/         seo · theme · palette · reveal · capability · tenure · about/ · hi/ · journey/ · nav/ · scene/
public/          _headers · _redirects · sitemap.xml · robots.txt · og.png · files/ · img/
scripts/         verify/ · og/ · versions/
docs/            versioning.md
```

Content lives in typed data files. Pages carry no business logic.

### 8.4 Hydration

Almost everything is static HTML. Page actions use one delegated listener (`actions.client.ts`, `data-action`), so neither the hero nor Contact needs to hydrate.

| Piece | Render | Hydration |
|---|---|---|
| `SiteNav` (with `ThemeSwitch`, `PaletteSwitch`), `SiteFooter`, skip link | SSR | Normal: small, and their controls must respond |
| `JourneyFlight` with `HeroCopy`, `RoleCard`, `RoleTimeline`, `DepthRuler` | SSR | `hydrate-never`. `journey.client.ts` builds charts and figures in `onNuxtReady`, and starts the camera only if `<head>` set `flight` |
| `AboutSection`, `ToolsSection`, `ContactSection` | SSR | `hydrate-never`; plugins add the portrait and the closing entrance |
| `WorkSection` | SSR | `hydrate-on-visible` (`rootMargin: 200px`) |
| `HiDialog` | Client, on demand | Mounted on first request, code warmed on `pointerover` or `focusin` of the trigger |
| `CommandPalette` | Client, on demand | On first use |
| `/versions`, 404 | SSR | Normal pages |

A `hydrate-never` component cannot contain children that hydrate.

---

## 9. Acceptance criteria

Performance is measured on a preview (see O-1 for SEO).

**Content and rendering**

- **AC-01 (RF-01, RNF-12, O-4).** *Given* `npm run generate`, *when* `dist/index.html`, `dist/versions.html` and `dist/404.html` are inspected, *then* each contains its `h1` and page content, and none is an empty `<div id="__nuxt">`.
- **AC-02 (RNF-07, RF-03, RF-07, RF-10).** *Given* JavaScript off at 1280×800, *when* `/` loads, *then* heading, sentence and actions are visible; "Say hi" opens the mail client; Experience shows the 4 roles as a readable list with period and duration as text; Work shows the 3 projects as a readable list with no overlapping text; the theme follows the system.
- **AC-03 (RF-03, RF-04).** *Given* viewports of 360, 768, 1280 and 1920px, *when* `/` loads, *then* there is no horizontal scroll (`scrollWidth === clientWidth`), at 1280×800 heading, sentence and primary action are fully inside the viewport, and at 1920px the container stays at 1440px with wider margins.

**Interaction and accessibility**

- **AC-04 (RF-02, RF-07, RF-10, RF-13).** *Given* keyboard only, *when* the page is traversed, *then* focus order is logical and every control shows a focus ring at once; the skip link appears on focus; tabs respond to arrows, Home and End; "Say hi" traps focus, Esc closes it and focus returns to the trigger; ⌘K and Ctrl+K open the palette, and arrows, Enter and Esc work.
- **AC-05 (M-01 to M-19).** *Given* `prefers-reduced-motion: reduce`, *when* `/` loads, *then* `document.getAnimations()` returns no running animation; there is no `flight` class and the roles are a static list with final figures; chart bars are drawn; the Work stack is open and its panels change without transition; no reveal applies; Nuxt skips the page transition.
- **AC-06 (RF-12).** *Given* a saved theme or the system preference, *when* the page reloads, *then* `data-theme` is applied before the first paint (no flash), and with a dark system and nothing saved the top layer of the Work stack uses the dark `--scene-soft-top` (B1).
- **AC-07 (RF-10).** *Given* the key is set and the Web3Forms route is faked in Playwright (no real email), *when* a valid form is sent, *then* a JSON `POST` goes to `https://api.web3forms.com/submit` with `access_key`, honeypot and `subject`, and the success state shows. *When* the response fails, the data is kept and the `mailto` appears. *When* a field is invalid it gets `aria-invalid` and its message. *Without* a key, Send is disabled.
- **AC-08 (RF-11).** *Given* a deploy, *when* `/files/Ilmar-Lopez-CV.pdf` is requested, *then* it answers 200 `application/pdf`; the hero and Contact links point to it; and `/files/cv-en.pdf` answers 301 to it. *Given* a second entry in `cv.ts`, the component shows a menu with no code change. **The menu part is not met** (T-39).
- **AC-09 (RF-13).** *Given* the palette is open, *when* the visitor types, *then* commands are filtered and every RF-13 command does its action.
- **AC-10 (RF-16).** *Given* a deploy, *when* a missing URL is requested, *then* it answers 404 with the 404 page text and `noindex`.
- **AC-11 (RF-14, RF-15, RV-05).** *Given* `/versions`, *when* it loads, *then* it lists v2 (current) and v1 (archived) with stack, capture and link, and the date where known (v1 has none); the v1 link resolves to `https://v1.ilmarlopez.com` with 200. The footer shows "All versions" and "Version 1, archived".
- **AC-26 (RF-04, RF-03).** *Given* JS and no reduced motion at 1440×900, *when* the flight is at p = 0, 0.25, 0.5, 0.75 and 1, *then* at each station exactly one plane receives pointer and focus (`tabIndex`), the depth ruler marks that role and there is no horizontal scroll. At 375×812, 360×800 and 390×844 the card behind does not overlap the hero text (at 375×667 and 360×740 it may show under the nav, see 10.4), and the hero's "Say hi" opens the dialog.
- **AC-27 (RF-06, RF-11).** *Given* the 4 cards, *when* each is reached, *then* duration equals the inclusive month count (Stori: 5 years 2 months in November 2026; Home & Media: 4 years 2 months; California: 4 months) and the count happens once (the first card shows its final value from the first frame and does not count); without JS the static text shows; the chart shows the 3 dated roles with the card's one in ink, years every 2 (every 3 on a phone) and the today line; only Stori's title links, to `https://www.storicard.com/` with `target="_blank"` and `rel="noopener"`.
- **AC-28 (RF-07).** *Given* 12 widths from 320 to 1920px and the 3 projects, *when* the stack is open, *then* no label or diamond leaves its stage or the viewport (margin ≥ 0px, measured with text ranges).

**Performance and quality**

- **AC-12 (RNF-01, RNF-02).** *Given* a preview, *when* mobile Lighthouse runs 5 times on `/` and `/versions`, *then* the median is ≥ 95 in the 4 categories, LCP < 1.5 s and CLS < 0.05. INP with real interactions (clicking a tab, opening "Say hi", changing theme) is < 200 ms.
- **AC-13 (RNF-03).** *Given* the initial load of `/`, *when* the scripts requested before any scroll or interaction are added up, *then* the total is ≤ 120 KB gzip, and the Work, dialog and palette chunks do not appear on the network before their trigger.
- **AC-14 (RNF-04).** *Given* the About photo, *when* the network is inspected, *then* it is served as AVIF or WebP, already resized, with explicit `width` and `height`, no CLS, and `loading="lazy"`.
- **AC-15 (RNF-05).** *Given* axe-core in Playwright, *when* `/`, `/versions` and 404 are scanned in light and dark, *then* there are 0 serious or critical violations (the flight exception is in RF-04). Manual review of contrast (including error text in dark), target size, focus not hidden by the sticky nav, heading order and the flight's text alternative.
- **AC-16 (RF-18).** *Given* the HTML of each route, *when* inspected, *then* `title`, `description`, canonical, OG and Twitter are present; `og:image` answers 200 and is 1200×630; the JSON-LD on `/` parses and has `jobTitle: "Senior Software Engineer"` and `worksFor.name: "Stori"`; `sitemap.xml` and `robots.txt` answer 200; the 404 is `noindex` (and carries no canonical).

**Fidelity, motion and tools**

- **AC-17 (O-5).** *Given* the site under `npm run dev`, *when* `/hallmark audit app/` and `node .agents/skills/hallmark/scripts/sloplint.mjs app --render --url http://localhost:3000/` run, *then* there are 0 FAIL, 0 REFLEX and 0 WARN (or each REFLEX is justified in writing). **Not met today** (T-66). The pixel comparison against the `f/` prototype is superseded: the prototype left the tree and the design moved on (T-67).
- **AC-18 (section 5).** *Given* a finished change, *when* `/review-animations` runs, *then* no finding is left open and each M-xx row was checked against [the table](animations.md#table).
- **AC-19 (optional).** *Given* `dist`, *when* `npx impeccable detect dist` runs (CLI only; no skill or hooks), *then* findings are resolved or ignored with a reason. Never run (T-69).
- **AC-20 (RF-17, RNF-08).** *Given* Chromium, *when* navigating `/` ↔ `/versions`, *then* a View Transition fires and the nav does not crossfade. Without support, navigation is instant with no console errors.
- **AC-21 (RF-20).** *Given* a desktop without reduced motion, *when* the wheel scrolls, *then* scroll is native (no Lenis) and the flight camera follows with no noticeable lag (INP does not get worse); dialogs scroll their content without dragging the page; nav links leave the heading visible under the sticky nav; "Experience" goes to the first role; and when the glide from a click on Work, Tools or Contact stops, that heading gets a coral line as wide as the word that fades by itself (M-20).

**Versioning, repo and content**

- **AC-22 (RV-01 to RV-04).** *Given* the launch, *when* verified, *then* `git rev-parse v1.0.0^{commit}` equals `origin/release/v1`; `https://v1.ilmarlopez.com` serves the `release/v1` build; MX and TXT records from `dig` are identical before and after; `ilmarlopez.com` resolves to the host (Cloudflare Pages) with valid HTTPS; and GitHub Pages is disabled (`gh api repos/IlmarLopez/ilmarlopez.github.io/pages` returns 404). **The last part is open** (RV-04).
- **AC-23 (RV-07).** *Given* the history, *when* reviewed, *then* nothing was committed directly to `main` or `release/*`, the agent created no tags, `.github/workflows/cd.yml` does not exist and the kept assets of section 0 are present.
- **AC-24 (RF-19, RNF-09).** *Given* `dist`, *when* searched with `rg`, *then* there is no Countly, `axios`, `api.ilmarlopez.com`, Facebook or Twitch, and no phone number other than the one in the WhatsApp link (spec 002); no employers' internal projects; only verified public repos; no invented metrics, clients or testimonials; and the "This portfolio" card and `versions.ts` name only technologies in `package.json`.
- **AC-25 (RNF-10, RV-08).** *Given* the repo and `dist`, *when* inspected, *then* `public/_headers` has the immutable cache for `/_nuxt/*`, and the Web3Forms key is not in the repo, only in the Cloudflare Pages variables.

---

## 10. Risks and open questions

### 10.1 Conflicts between the brief and the design

| ID | Conflict | Resolution |
|---|---|---|
| **R1** | The brief asked for "areas of expertise"; the design has "Selected work" with 4 public repos, and Ilmar rules out internal projects | The design wins. The areas are covered by About, Experience and Tools |
| **R2** | The reference CSS stamp put the photo in About but its HTML had none | Superseded: About has the code portrait (Q1, RF-05) |
| **R3** | The brief used "Hi 👋" | No emoji (Floor 11) |
| **R4** | The design copy does not repeat "cost reduction and automation" or "Python to Go migration" from the brief | Keep the design copy. If wanted back, it goes in the Stori role |
| **R5** | The brief allowed an optional shader background | No shader or WebGL. Spec 002 added a 2D canvas layer behind the hero |
| **R6** | The brief asked for GSAP | Superseded by Q11: GSAP is not installed |
| **R7** | `frontend.mdc` allows only `transform`, `opacity`, `filter` and `clip-path`, but the design transitions paint on buttons and links | Paint transitions are allowed for hover feedback (≤ 220 ms). Amending `frontend.mdc` is suggested |
| **R8** | `frontend.mdc` and the brief assume a hero photo with `fetchpriority="high"` | The hero has no photo. The About photo is `lazy` |
| **R9** | The reference "View CV" had a `download` attribute | Superseded by Q2 |
| **R10** | At ≤ 60rem the nav hides its links | Accepted: it is one page and the wordmark goes home |
| **R11** | The `f/` prototype replaced the earlier "Live System" hero with the flight | Superseded: Ilmar approved `f/` on 2026-11-24 and `design.md` was rewritten for it |
| **R12** | Planes ahead of the camera dim with depth; axe measures 3.4:1 to 1.1:1 there, while the static list passes | The design is kept and `verify:a11y` excludes only those planes. Ilmar was to decide in T-65: accept it as a preview, or dim the near planes less (at `--o` 0.7 axe measures 3.4:1, so reaching 4.5:1 needs a higher value and less depth). **No decision is recorded** |

### 10.2 Defects of the reference design, fixed in the port

| ID | Defect | Rule that keeps it fixed |
|---|---|---|
| **B1** | The system-dark block missed `--scene-soft-top`, leaving a light layer on a dark page | Each color is defined once with `light-dark()` (AC-06) |
| **B2** | The Work inspector needed JS: panels hidden, stack collapsed with overlapping labels | Without JS, 4 projects listed and stacks open (AC-02) |
| **B3** | The `design.md` token table omitted `--color-accent-ink`, `--color-field-ink` and `--color-field-muted` | The values are in `tokens.css`. Adding the two `field` ones to the table needs Ilmar's approval (T-21, open) |
| **B4** | `.container` clashed with the Tailwind utility | Renamed `.site-container` |
| **B5** | Hanken Grotesk was loaded at 400 and 600 while weight 500 was used | Loaded as a variable range |
| **B6** | `--color-error` and `--color-success` had no dark value | Not ported. Error text uses `--color-error-text` (≥ 4.5:1, AC-15) |
| **B7** | Work labels were anchored at `top: 50%`, which after rotation floats about 80px above the plate's corner | Anchor at the right vertex: `left: 100%; top: 100%; transform-origin: 0 0; transform: rotateZ(42deg) rotateX(-58deg) translateY(-50%)`, guide starting at the vertex. `verify:sections` checks ≤ 1px |
| **B8** | Obsolete: the Lambda nodes and scene labels left with the "Live System" hero | None |
| **B9** | On phones the Work labels were cut at the right edge (fixed 10rem stack) | Size the stack from the stage width with container units (AC-28) |

### 10.3 Surfaces the reference did not design

Superseded: `/versions`, the 404, the command palette, the skip link, the footer hint and the About photo have been designed and built (spec 002). Only the CV menu is still undesigned (T-39). `design.md` is extended only after Ilmar approves (Q3).

### 10.4 Technical risks

| Risk | State and mitigation |
|---|---|
| The 120 KB gzip budget | Holding. Keep `hydrate-never` and on-demand chunks; `verify:js` guards it |
| Flight performance on low-end phones and Safari differences (`perspective`, `preserve-3d`, CSS variables per frame) | **Open.** The rAF stops at the target; `will-change` only when needed. Not tested on Safari or a real iPhone (T-71), and the >50 ms task criterion is not fully met (T-60) |
| The static duration (without JS) is computed at build and ages | Accepted: the script recomputes it, and without JS it is approximate |
| At 375×667 and 360×740 the card behind the hero shows about 30px under the nav (worse at 320×568) | Accepted: cosmetic, does not touch text. If it bothers, hide the card summary at those heights |
| `--tag` fixes the width of the widest Work label | Update it when adding a longer label; AC-28 catches it |
| An entrance from opacity 0 can delay the `h1` LCP | Applies only if M-01 is built: measure with and without; if it costs more than 100 ms, the `h1` animates only `transform` |
| The inline theme script complicates a strict CSP | CSP stays optional (RNF-10) |
| Web3Forms spam and free-plan limits | Honeypot; the `mailto` is always an alternative. No real end-to-end send is recorded (T-74) |

### 10.5 Questions for Ilmar

All are settled.

| ID | Question | Answer |
|---|---|---|
| **Q1** | Where the photo goes | About, optimized and `lazy` |
| **Q2** | "View CV" behavior | New tab, no `download` |
| **Q3** | Extend the reference design | Yes, component by component; `design.md` grows only after approval |
| **Q4** | GSAP scope | Superseded by Q11 |
| **Q5** | Lenis | Not included |
| **Q6** | How ⌘K is discovered | A footer hint and a nav key, with a fine pointer only (spec 002) |
| **Q7** | Analytics | None in 2.0. A later option is self-hosted Umami, without cookies |
| **Q8** | Notice on v1 | None (RV-02) |
| **Q9** | `/versions` dates | v2 December 2026; v1 undated |
| **Q10** | Working tree | CV committed separately; `.playwright-mcp/` and `.tmp/` ignored; `design.md` committed (`design/` was later removed; it is in git at `faf6eca`) |
| **Q11** | GSAP and the "This portfolio" card | No GSAP; the card says "Nuxt, Tailwind, CSS motion" |
| **Q12** | PDF title | The current PDF has a title in its metadata |

### 10.6 Sources

Superseded: the research notes (Context7, npm, GitHub) are in git history. Check current documentation before using a Nuxt, Tailwind, View Transitions or Web3Forms API.

### 10.7 Changes after the `f/` prototype (2026-11-24)

Superseded: they are folded into sections 3 and 5.
