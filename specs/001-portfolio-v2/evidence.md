# Evidence 001: ilmarlopez.com v2

Measured results, open items and the findings still in force. Dates are when each result was measured or recorded. Raw output goes to `.tmp/`, which is not committed. 1 KB is 1000 bytes, as in DevTools.

Links: [spec](./spec.md) · [motion](./motion.md) · [plan](./plan.md) · [tasks](./tasks.md) · [spec 002](../002-enhancements/spec.md)

## 1. Open items

| Item | State | Ref |
|---|---|---|
| Real devices | Never tested on a real iPhone or in desktop Safari (flight, Work stack, sheet over the keyboard, View Transitions, `<dialog>`, `light-dark()`); only Playwright WebKit and the simulator | T-71, RNF-08 |
| Phone keyboard under "Say hi" | Only a simulated `visualViewport` | T-82, T-71 |
| VoiceOver | Never tested | T-71 |
| Firefox | View Transitions fallback never tested there | T-57 |
| Form delivery | No real message has been sent; tests fake Web3Forms | T-74 |
| Headers | `Permissions-Policy` is missing | T-47 |
| Keyboard suite | `verify:keyboard` does not exist (AC-04) | T-64 |
| Motion not built | M-01, M-03, M-09, M-15 | T-51, T-53, T-54, T-58 |
| Long tasks | Criterion not fully met (section 4) | T-60 |
| Manual accessibility review | Not recorded as a whole (section 6) | T-65 |
| Hallmark | `/hallmark audit` not run; `sloplint` has 1 REFLEX and 8 WARN (AC-17, O-5); two tokens missing from `design.md` | T-66, T-21 |
| Faded planes ahead of the camera | No decision by Ilmar is recorded; the design is unchanged | R12 |
| Desktop Lighthouse | Never recorded | T-68 |

## 2. Budgets and latest results

| Metric | Budget | Latest result | Measured |
|---|---|---|---|
| Initial JS of `/` (O-3, AC-13, RNF-03) | 120 KB gzip or less | 89.9 KB | 2026-12-24, local build |
| Lighthouse mobile (AC-12) | 95 or more in all four | `/` 100 / 97 / 100 / 100, `/versions` 100 in all four | 2026-12-24, production |
| LCP | under 1.5 s | `/` 1.1 s, `/versions` 1.3 s | same |
| CLS | under 0.05 | 0 on `/` | same |
| INP | under 200 ms | 56 to 64 ms | 2026-12-24, production |

The four Lighthouse scores are performance, accessibility, best practices and SEO, each a median of 5 runs. The 97 comes from the contrast of the dimmed cards in the background (R12).

## 3. JavaScript weight

The measure is the sum of gzip (level 9) of the scripts `/` requests before any scroll or interaction: `npm run generate && npm run verify:js`.

| Point | Date | gzip KB | Headroom KB |
|---|---|---:|---:|
| Empty app (commit `abbc7e0`) | 2026-11-24 | 73.4 | 46.6 |
| Assembled home | 2026-11-24 | 80.0 | 40.0 |
| With the dialog's delegated listener and the nav marks | 2026-11-24 | 83.4 | 36.6 |
| Current build | 2026-12-24 | 89.9 | 30.1 |

- The empty app was 198.3 KB uncompressed in 4 scripts, plus 388 bytes inline. Its entry (Vue, router, Nuxt runtime) was 72.9 KB gzip, so the runtime alone takes about 61% of the budget. That is why sections use `hydrate-never` and there is no animation library (Q5, Q11).
- The current figure is from `npm run verify:js` on the code of 2026-12-24 (89 878 bytes gzip, entry 83.2 KB).
- The dialog chunk (3.8 KB gzip, 8.9 KB raw) is not in the first load. The Work and palette chunks also wait for their trigger.
- Never explained: on 2026-11-24 one branch measured 83.3 KB without the arrival mark, against 81.4 KB in the previous record.

## 4. Lighthouse, responsiveness and animation

- Lighthouse and INP results are in section 2. INP was taken with a Work tab, the theme switch and "Say hi".
- Esc right after opening "Say hi" closes it without waiting for the animation: 26 ms on production (2026-12-24).
- Flight at rest: 0 animation frames requested in 500 ms (AC-26).
- Each PR was measured with 4x CPU throttling. In spec 002 PR B the flight at 768×1024 had more tasks over 50 ms than the baseline (T-60).

## 5. Automated checks

`npm run verify` runs 20 suites against `dist/` (or `VERIFY_BASE`).

| Suite | Covers |
|---|---|
| `selftest` | The harness: a wrong assertion fails with *expected* and *received*; the server answers 200, 404 with `404.html` and rejects `/../` |
| `theme` | AC-06, B1 |
| `palette` | AC-138 to AC-142 |
| `nav` | RF-02, RF-12, M-07 |
| `commands` | RF-13, AC-143 to AC-148 |
| `hero` | RF-03, RF-11, RNF-07 |
| `journey` | RF-04, RF-06, RNF-07, AC-05, AC-17 (first view), AC-26, AC-27, AC-154 to AC-156 |
| `scene` | AC-111 to AC-115 |
| `wow` | AC-116 to AC-127 |
| `sections` | RF-05, RF-07 to RF-09, RF-11, AC-02, AC-14, AC-28, AC-149 to AC-152, AC-157, B2, B7, B9 |
| `anchors` | RF-02, RF-20, M-16, M-17, M-20, AC-21 |
| `dialog` | RF-10, AC-04, AC-07, M-12 |
| `layout` | AC-03: no sideways scroll at 360, 768, 1280 and 1920 px |
| `nojs` | AC-02 |
| `reduced` | AC-05 |
| `a11y` | AC-15: axe on `/`, `/versions` and 404, light and dark |
| `seo` | AC-128 to AC-131 |
| `pages` | AC-133 to AC-137 |
| `js` | AC-13 |
| `redirects` | AC-08, AC-10, `_redirects` and `_headers` |

The flight, card and stack checks (AC-26 to AC-28) live in `journey`, `wow` and `sections`; there are no `verify:flight`, `verify:cards` or `verify:stack`. The last full run count recorded here is from 2026-11-24: 14 suites, 116 checks, all green.

Every new check is expected to be seen failing: break the product on purpose, see it go red, restore the code.

## 6. Accessibility

| Check | Result |
|---|---|
| axe | No serious or critical violations (`verify:a11y`); the dialog at rest, with errors and confirmed, light and dark: 0 violations |
| Contrast | The checks in `verify:palette` and `verify:pages` pass |
| Focus not hidden by the sticky nav | Tab walk by hand on production, 2026-12-24: 26 stops, each with a visible ring and in view |
| Targets of 24×24 px, heading order | No manual result recorded |
| Text alternative of the flight | The planes stay in the DOM for screen readers; not tried with VoiceOver |

**R12.** Measured on 2026-11-24: planes ahead of the camera fade by depth (`--o` 0.7, 0.4, 0.1) and axe reported 28 contrast nodes, from 3.41:1 down to 1.14:1. The hero, the front plane and the static list pass. `verify:a11y` audits the list in full and, in flight, excludes only the planes ahead. Since PR A the first card is at full ink (AC-110).

## 7. Layout measurements (2026-11-24)

- **Work stack (AC-28).** 12 widths from 320 to 1920 px by 4 projects: no label or diamond leaves the stage or the viewport. Tightest margin 11 px ("Python functions" at 320 px). With `--pu` fixed at 13rem (defect B9) labels overflow by 87 to 170 px at 320 px.
- **Stack labels (B7).** Each label centre is within 1 px of the layer's right vertex; with `top: 50%` injected the same measure is 40 px off.
- **Layout shift.** The timeline strip reserves its height from `--rows`; `verify:journey` requires a shift under 0.02 with reduced motion.

## 8. Visual fidelity to the first reference (historical)

`design/hallmark/f/` is no longer in the tree and the design has moved on (T-67), so these cannot be repeated. Measured on 2026-11-24 as differing pixels (channel over 24/255), against a proposed threshold of 2% (AC-17); a 1 px shift gives 2.16%.

- First frame: 0.02% at 375×700 and 0.01% at 1280×800, in light and dark.
- Contact: 0.78% at 1280 (light) and 1.07% at 375 (dark), from antialiasing of the headline.
- "Say hi" dialog: 0.00 to 0.19% at 1280 and 375 px.
- At 1440 px it was never measured.

## 9. Findings and decisions in force

**Head, theme and CSS**
- Unhead owns the `theme-color` metas and reverts outside changes on hydration. The inline script sets only `data-theme` and `js`; both metas always exist and only their `content` changes (T-09, T-22).
- In a Vue `<style scoped>`, whatever follows `:global(...)` is dropped. Selectors starting at `<html>` go in an unscoped `<style>`.
- `tokens.css` is unlayered and beats `@layer base`, so responsive overrides of tokens such as `--gutter` belong in `tokens.css`.
- After changing `nuxt.config.ts`, delete `.nuxt`, `.output` and `dist` before generating; a stale build once mixed assets.

**Loading and fallback**
- `flight` and `js` are set before first paint. Without `app-ready` within 8 s the boot script removes both, leaving the plain list; the plugin restores `js` if the bundle arrives late (T-30, T-52).
- `/#experience` is read when the plugin starts, because the router drops the hash for a moment during hydration. In flight the heading's `scroll-margin-top` cancels the 96 px `scroll-padding-top`.
- The four Work panels share one grid cell and inactive ones use `visibility: hidden`, so changing tabs moves nothing below.

**Nav (T-84, T-85)**
- A clicked link stays marked until the visitor scrolls on their own; without this, tall windows ended on the wrong link.
- The spy watches the `style` of `#journey`, because the camera follows the scroll with inertia.
- The arrival mark (M-20) adds nothing at rest: same page height and text boxes, glyph pixels differ by at most 1/255. It restarts with a forced reflow. With reduced motion it needs `transition: none` (1 of 48 readings was a frame late without it, 0 of 48 with it).

**"Say hi" (T-36 to T-38)**
- One document listener uses `pointerover` and `focusin`, since `pointerenter` does not bubble and the sections are not hydrated.
- `onClose` returns focus only if nothing else holds it: 3 of 48 rounds failed under load before, 0 of 96 after.
- Web3Forms gets JSON and only a 200 with `success: true` counts as sent. The key is never in the repo, tests rewrite it and send nothing, and without a key Send is disabled and a `mailto:` is offered.
- There is no Content-Security-Policy; one must allow `connect-src https://api.web3forms.com`.
