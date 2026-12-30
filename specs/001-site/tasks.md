# Tasks 001: ilmarlopez.com v2

**Status:** approved by Ilmar on 2026-11-24 and reviewed at close on 2026-12-24: 67 done, 13 pending, 5 no longer apply.

**Reading it:** `[x]` done, `[ ]` pending (with the reason), struck through means it no longer applies. "PR A" to "PR I" are the deliveries of spec 002. Since 2026-12-22 the site is hosted on Cloudflare Pages, not Netlify.

**Links:** [spec](./spec.md) · [motion](./animations.md) · [plan](./plan.md) · [evidence](./measurements.md) · [spec 002](../002-features/spec.md)

## M0 · Setup and foundations

- [x] **T-01 · Repo hygiene** · RNF-11, RV-08
- [x] **T-02 · Update local Node** · RNF-11
- [x] **T-03 · Commit the spec, the design reference and the CV** · RV-07, AC-23, Q10a
- [x] **T-04 · Dependencies** · RNF-11
  No GSAP and no Lenis (Q11, Q5); TypeScript stays on 5.9 because `vue-tsc` does not support 7.
- [x] **T-05 · `nuxt.config.ts` and strict TypeScript** · RNF-12, AC-01
- [x] **T-06 · Tokens** · RF-12, AC-06, B1
- [x] **T-07 · `base.css` and `main.css` with the Hallmark stamp** · Floor 15, B4
- [x] **T-08 · Self-hosted fonts** · RNF-09, RNF-02, B5
- [x] **T-09 · App shell and `<head>`** · RF-12, AC-06
- [x] **T-10 · Typed data layer** · RF-05, RF-06, RF-07, RF-08, RF-09, RF-11, RV-05, AC-24
- [x] **T-11 · Verification harness** · AC-01, AC-02, AC-03, AC-04, AC-05, AC-15
- [x] **T-12 · Evidence file and JS baseline** · RNF-03, AC-13
- [x] **T-13 · Netlify site for v2** · RV-03, RV-08, RNF-12
  Replaced by Cloudflare Pages; the old CV redirect now lives in `public/_redirects`.
- [x] **T-14 · PR `feat/foundation` to `v2`** · AC-23
  PR #8; it was merged before Netlify was set up, so the preview check moved to T-13.

## M1 · v1 on its own address

- [x] **T-15 · Separate site for v1** · RV-01, AC-22
  Published from Cloudflare Pages, not Netlify; `release/v1` is still at `1c0814b`.
- [x] **T-16 · Domain `v1.ilmarlopez.com`** · RV-01, AC-22
  Answers 200 over HTTPS and Ilmar confirmed that email works; the DNS snapshot is not in the repo.
- **T-17 · ~~"Archived version" notice on v1~~** · RV-02, Q8
  No notice: v1 is never touched (Ilmar's decision); v2 already links to it from `/versions` and the footer.

## M2 · Hallmark pass (Q3): design checkpoints

- [x] **T-18 · About with photo and ⌘K hint in the footer** · RF-05, RF-14, Q1, Q6
  About was chosen on local prototypes (PR I) and the hint shipped in PR H; there is no `design/hallmark/e/`.
- [x] **T-19 · `/versions` and 404 design** · RF-15, RF-16
  Designed from sketches approved in PR F.
- [x] **T-20 · ⌘K palette, skip link and CV menu design** · RF-13, RF-11, RF-02
  Palette and skip link shipped in PR H; the CV menu was not designed and moved to T-39.
- [ ] **T-21 · Missing tokens in `design.md` and contrast** · B3, B6, AC-15
  Tokens exist and the suites cover contrast; `--color-field-ink` and `--color-field-muted` still need to be added to `design.md`, which needs approval.

## M3 · Static sections

- [x] **T-22 · SiteNav and ThemeSwitch** · RF-02, RF-12, M-07, AC-06
- [x] **T-23 · SkipLink** · RF-02, AC-04
  "Skip to content", delivered with PR H (AC-148).
- [x] **T-24 · HeroCopy and CvLink** · RF-03, RF-11, RNF-07, AC-02, AC-03
- [x] **T-25 · JourneyFlight and DepthRuler, static** · RF-04, AC-17
  Built together with T-27, T-79 and T-52, ahead of plan order.
- [x] **T-26 · About with photo** · RF-05, RNF-04, AC-14
  A portrait written in code from `me_v3-cut.webp`, a pre-sized WebP served as is, without `<NuxtImg>` (PR I).
- [x] **T-27 · RoleCard and Experience data** · RF-06
- [x] **T-79 · RoleTimeline and figures** · RF-06, AC-27
- [x] **T-28 · Tools** · RF-08
- [x] **T-29 · Work without JS** · RF-07, RNF-07, B2, B7, AC-02
- [x] **T-30 · Work tabs** · RF-07, AC-04, AC-13
- [x] **T-81 · Sizing of the Work stack** · RF-07, B9, AC-28
  Checked by `verify:sections`; the planned pixel comparison with the reference was not done.
- [x] **T-31 · Contact and social links** · RF-09, RF-11, AC-24
- [x] **T-32 · Footer** · RF-14, Q6
  "All versions" and the ⌘K hint arrived later (T-43, T-41).
- [x] **T-33 · Home assembly and hydration** · RF-01, RNF-03, AC-01, AC-13
- [x] **T-84 · Nav: smooth anchors and indicator of the section on screen** · RF-02, RF-20, M-16, M-17, AC-21
- [x] **T-85 · Nav: arrival mark on the section heading** · RF-02, RF-20, M-17, M-20, AC-21
- [x] **T-34 · Home sweep** · AC-03, AC-17, RNF-01
  Captures in each PR, Lighthouse on production, `sloplint` 0 FAIL; `sloplint --render` does not run here (`puppeteer-core` is missing).
- [x] **T-35 · PR `feat/sections` to `v2`** · AC-17
  PR #11.

## M4 · Interactions

- [x] **T-36 · Delegated actions and lazy mounting of the dialog** · RF-10, AC-13
- [x] **T-37 · `HiDialog`: UI, focus and validation** · RF-10, AC-04
- [x] **T-82 · HiDialog on phones: a sheet above the keyboard** · RF-10, AC-04
  Tested with a simulated `visualViewport`; a real keyboard is still untested (T-71).
- [x] **T-38 · Web3Forms integration** · RF-10, AC-07, RV-08
  Tests fake the endpoint; no real message has been sent yet (T-74).
- [ ] **T-39 · CV menu for several languages** · RF-11, AC-08
  There is only one CV; the menu is needed when a second language exists.
- [x] **T-40 · Command palette** · RF-13, AC-09
  Delivered with PR H.
- [x] **T-41 · ⌘K / Ctrl+K shortcut, loaded on demand** · RF-13, AC-04, AC-13
  The hint is in the footer and also in the nav (AC-147).
- [x] **T-42 · PR `feat/interactions` to `v2`** · AC-04
  PR #12.

## M5 · Pages, SEO and operations

- [x] **T-43 · `/versions`** · RF-15, AC-11, AC-01
  Delivered with PR F.
- [x] **T-44 · 404 page** · RF-16, AC-10, AC-01
  Delivered with PR F.
- [x] **T-45 · Per-route metadata and JSON-LD** · RF-18, RNF-06, AC-16
  Delivered with PR E and PR F; only `/` carries JSON-LD (AC-136).
- [x] **T-46 · OG image, sitemap and robots** · RF-18, RNF-06, AC-16
  The image is a card with the name and the code portrait (`scripts/og/card.mjs`), not a capture of the hero.
- [ ] **T-47 · Headers and CV redirect** · RNF-10, RF-11, AC-25, AC-08
  Immutable cache, `X-Content-Type-Options`, `Referrer-Policy` (the last two set by Cloudflare) and the CV 301 are done; `Permissions-Policy` is missing.
- [x] **T-48 · Capture of v1 for `/versions`** · RV-05, AC-11
  WebP, made together with the v2 capture by `scripts/versions/capture.mjs`.
- [x] **T-49 · PR `feat/pages-seo` to `v2`** · AC-01
  Delivered as PRs #31 and #33; the branch `feat/pages-seo` never existed.

## M6 · Motion

The motion table is in [animations.md](./animations.md). GSAP only if the CSS stack had failed (Q4); no Lenis (Q5).

- [x] **T-50 · Confirm the motion table** · AC-18
  The table was updated with each PR, up to M-25.
- [ ] **T-51 · M-01 hero settle** · M-01, AC-05, AC-12
  Not built: the hero `h1` appears with no entrance.
- [x] **T-52 · M-02 camera flight** · M-02, RF-04, AC-05, AC-26
  Checked by `verify:journey`; there is no `verify:flight`.
- [ ] **T-53 · M-03 planes arriving** · M-03, AC-05
  Not built: the planes do not arrive from the depth on load, and `design.md` no longer describes it.
- [ ] **T-54 · M-04, M-05, M-06, M-08, M-09 and M-17 micro-interactions** · AC-18
  M-04, M-05, M-06, M-08 and M-17 are done; M-09, the fade of the Work panel, is missing.
- [x] **T-55 · M-10 and M-11, Work stack in CSS** · AC-05, AC-13
  Done with PR C, which added the pulse (M-21); no GSAP (AC-119 to AC-123).
- [x] **T-56 · M-12 and M-13, dialog and palette** · AC-05
- [x] **T-57 · M-14 View Transitions** · RF-17, RNF-08, AC-20
  Done in PR F; not tested in Firefox.
- [ ] **T-58 · M-15 reveal and M-16 anchors** · RF-20, AC-21
  M-16 is done (T-84); M-15, the block reveal, is missing.
- [x] **T-59 · Measure the flight's INP and record Q5 and Q11** · RF-20, AC-12, AC-21
  INP on production 56 to 64 ms (tab, theme and "Say hi"); no Lenis or GSAP in `package.json`.
- [x] **T-80 · M-18 and M-19, card reading and chart** · AC-05, AC-27
  Covered by `verify:journey` and `verify:wow`.
- [ ] **T-60 · Motion performance** · RNF-02
  Measured with 4x CPU throttling in each PR; in PR B the flight at 768×1024 had more tasks over 50 ms than the baseline, so the criterion is not fully met.
- [x] **T-61 · `/review-animations`** · AC-18
  Applied PR by PR, with one accepted exception (keyboard in Work); there was no single pass over all the motion.
- **T-62 · ~~PR `feat/motion` to `v2`~~** · AC-18
  The branch never existed; motion came in with the spec 002 PRs. What is missing is in T-51, T-53, T-54 and T-58.

## M7 · Quality

- [x] **T-63 · Viewport suite** · AC-03
  `verify:layout` covers sideways scroll and `verify:hero` the hero at 1280×800; the 1440 px container at 1920 px was checked by hand.
- [ ] **T-64 · Keyboard, reduced-motion, no-JS and theme suites** · AC-02, AC-04, AC-05, AC-06
  The last three pass; the Tab walk was done by hand on production (26 stops) but there is no `verify:keyboard`.
- [x] **T-83 · Flight, cards and stack suites** · AC-26, AC-27, AC-28
  Covered by `verify:journey`, `verify:wow` and `verify:sections`, under those names.
- [x] **T-65 · Accessibility with axe** · AC-15, RNF-05
  axe and the contrast checks pass; the manual review was not recorded separately.
- [ ] **T-66 · Hallmark audit** · AC-17, O-5
  `sloplint` gives 0 FAIL, 1 REFLEX and 8 WARN (one is the side bar of the chosen project in forced colors, like the normal mark); `/hallmark audit` was not run.
- **T-67 · ~~Visual fidelity against the reference~~** · AC-17
  `design/hallmark/f/` left the tree and the design kept evolving.
- [x] **T-68 · Lighthouse and JS budget** · AC-12, AC-13, RNF-01, RNF-02, RNF-03
  Measured on production rather than a preview; numbers in [measurements.md](./measurements.md).
- **T-69 · ~~`impeccable detect` (optional)~~** · AC-19
  It was optional and was not run.
- [x] **T-70 · Content audit** · AC-24, AC-25, RF-19
  No retired services or links in `dist`, `app` or `public`; the only hit is `facebookexternalhit`, from Nuxt's bot detection.
- [ ] **T-71 · Test in Safari and on a real iPhone** · RNF-08, RF-04, RF-07, RF-10, AC-20
  Not tested in desktop Safari or on a real iPhone; only in Playwright WebKit and the simulator.
- **T-72 · ~~PR `feat/quality` to `v2`~~** · AC-12, AC-17
  The branch never existed; tests came in with each PR.

## M8 · Launch

- [x] **T-73 · Versioning docs and README** · RV-06, RV-07
  [`README.md`](../../README.md) presents the site; [`docs/development.md`](../../docs/development.md) and [`docs/versioning.md`](../../docs/versioning.md) hold the setup and the release process, written for Cloudflare Pages.
- [ ] **T-74 · Launch checklist** · RV-04, AC-22
  The site is already live, so the list was not written. One point still stands: a real form submission to `me@ilmarlopez.com` (tests use a fake route).
- [x] **T-75 · Final `versions.ts`** · RV-05, AC-11, Q9
  v2 is December 2026; v1 has no date because it is not known.
- [x] **T-76 · PR `v2` to `main`** · all
  Several PRs; the first was #15.
- [x] **T-77 · Launch** · RV-04, AC-22, AC-23
  Cloudflare Pages serves the apex, `www` and `v1`; tag `v2.0.0` exists (2026-11-24). GitHub Pages is still enabled on the repo; turning it off is Ilmar's call.
- [ ] **T-78 · Closing** · all
  Closes with a final AC checklist once the pending tasks are done or dropped.
