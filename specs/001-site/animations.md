# Motion (spec 001, section 5)

Part of [spec 001](spec.md). Durations and easings are the tokens in [`tokens.css`](../../app/assets/css/tokens.css); the look of each moment is in [`design.md`](../../design.md). Acceptance: AC-05, AC-18 and AC-21 in the spec, and the motion criteria of [spec 002](../002-features/spec.md).

Choreography is decided with Emil Kowalski's skills (`emil-design-eng`). If they clash with the Hallmark Floor, the Floor wins.

## Principles

1. **Purpose.** Animate only to orient, give feedback or show a relationship. The flight shows time as depth, the Work stack shows layers, the time chart shows where each role falls, the hero settles once.
2. **Frequency decides.** Keyboard shortcuts and the palette: no animation ("No animation. Ever."). Frequent controls: ≤ 220 ms. A theme or palette change is rare and opens in a 500 ms circle (spec 002); with the keyboard it is instant. Illustrative, rare, non-blocking moments (hero 420 ms, plane arrival 700 ms, stack 700 ms) are allowed.
3. **Easing.** `ease-out` tokens for entrances and responses. Never `ease-in` on an entrance; quick 120 ms exits of panels and cells may use `--ease-in`. `linear` only for the send spinner and scroll-linked motion.
4. **Properties.** Movement uses only `transform` and `opacity`. Hover feedback may transition paint only (`background-color`, `color`, `border-color`, `background-size`) for ≤ 220 ms (R7). Never `width`, `height`, `top`, `left` or `transition: all`. The exceptions are the color circle (`clip-path`) and the two canvases.
5. **Interruptible.** Every animation can be cancelled by input and never blocks interaction.
6. **Each block enters once.** The hero settles on load and blocks after the flight rise 12px once (M-01 and M-15, both not built). One scroll-driven pattern per page: the flight on the home, the plates on `/versions`. No ScrollTrigger.
7. **Reduced motion means less and softer.** Movement goes, opacity changes that aid understanding stay, and content is visible without JS.
8. **Tools.** CSS first. `journey.client.ts` moves the flight (rAF and CSS variables) and counts the figures; small plain DOM plugins handle the nav mark, the closing, the portrait and the hero lines. No GSAP, Lenis, SplitText, ScrollTrigger, `motion-v` or shader. Page, theme and palette transitions are View Transitions styled in CSS.
9. **One pointer effect, in the hero only.** "Profundidad" (spec 002, 2D canvas): lines near the pointer bend and turn coral, a soft light follows, and the first card leans at most 3°. It moves only when the pointer moves or the page scrolls. The system cursor does not change and nothing else follows the pointer (the 404 stack leans with the pointer on its own page, M-24).

## Table

| ID | Element | Trigger | Property | Duration / easing | Order / stagger | If interrupted | Reduced motion |
|---|---|---|---|---|---|---|---|
| M-01 | Hero: `h1` by lines, sentence, actions. **Not built** (T-51) | First load of the document (not on navigating back) | `h1`: `translateY` 105 % → 0 behind a mask per line. Sentence and actions: `opacity` 0 → 1, `translateY` 8px → 0 | 420 ms, `--ease-out` | Lines 0 / 70 ms; sentence 140 ms; actions 200 ms | One-shot CSS, never blocks input | No animation, visible |
| M-02 | Flight camera | Scrolling the 480svh journey, with JS and no reduced motion | `transform` and `opacity` of each plane through `--x --y --z --o --po` | Continuous: exponential smoothing of about 90 ms; each plane dwells between 0.22 and 0.78 of its slice (smoothstep) | One plane per slice | Each frame starts from the current value; the scroll always leads and the rAF stops on arrival | No flight: static list |
| M-03 | Plane arrival. **Not built** (T-53) | Load, with the flight on | `--zi` −700px → 0 and `--pi` 0 → 1 (`@property`) | 700 ms, `--ease-out` | Nearest to farthest: 200 ms + 80 ms per plane; the ruler last | One-shot CSS | No arrival |
| M-04 | Link underline | Hover / `:focus-visible` | `background-size` 0 → 100 % (2px, accent) | 220 ms, `--ease-out` | None | Reverses from the current state | Instant |
| M-05 | Button and switch color | Hover | `background-color`, `color`, `border-color` | 120 ms, `--ease-out` | None | Reverses | Instant |
| M-06 | Button press | `:active` | `scale` 0.97 | 120 ms, `--ease-out` | None | Reverses | No scale; the color change stays |
| M-07 | Theme or palette change (spec 002) | Click or tap on the switch or a dot | Circular `clip-path` growing from the control over the old picture (View Transitions) | 500 ms (`--dur-reveal`), `--ease-out` | None | A click during the circle ends it and reaches its link or button; a color applies at once | Instant; also with the keyboard or without support |
| M-08 | Work tab color | Hover / selection | `color` | 220 ms, `--ease-out` | None | Reverses | Instant |
| M-09 | Work panel. **Not built** (T-54): the panel changes at once | Tab selection | `opacity` out then in; detail text rises `translateY` 8px → 0 line by line | Out 120 ms `--ease-in`; in 220 ms `--ease-out` after it | Detail lines +40 ms each | A new selection starts from the current value | Instant |
| M-10 | Work stack layers | First time ≥ 40 % visible, and each tab selection | `translateZ` of each layer: 6px → `--gap` (54px; 44px at ≤ 60rem) | 700 ms (`--dur-stack`), `--ease-out` | 60 ms, bottom to top | A new pick restarts on the chosen stack, with no jumps or two at once. A stack already in view when the script arrives is not closed | Stack open (also in print) |
| M-11 | Work layer labels | As the stack opens | `opacity` 0 → 1 | 420 ms, `--ease-out` | 300 ms delay | Follows M-10 | Visible |
| M-12 | "Say hi": open, send, success, close | Pointer click and submit | Open: `opacity` and `translateZ` −60px → 0; `::backdrop` `opacity`. Send: form planes recede (`translateZ` to −220px, `opacity` 0), the card settles into its new size (`scale` 0.97 → 1), the question and the message come from −140px, then a small paper plane with "Sending…" under the message; the coral line goes to `scaleX` 0.82. Success, one beat at a time: the plane flies off (`translate`, `scale`), a check is drawn where it was (`stroke-dashoffset`) with "Sent", typing dots, the answer from −140px, the buttons. A tick pops by each finished answer. Closing after a send recedes to −240px. On a phone the sheet slides up | In 220 ms, out 120 ms; send 1600 ms, shown at least 1400 ms; form 220 ms; parts 420 ms; plane 400 ms, check 300 ms; `--ease-out` | Form planes 40 ms apart. After the success: plane 0, check 350, dots 900, answer 1500, buttons 1950 ms. The parts keep their places | Esc or close during an animation closes without waiting and drops the request | No travel or flight: the states change at once and the check is complete |
| M-13 | Command palette | ⌘K / Ctrl+K or its buttons | None | 0 | None | Not applicable | Not applicable |
| M-14 | Page transition | Client navigation between `/`, `/versions` and the 404 | Old page `opacity` out; new page `opacity` + `translateY` 8px → 0. The nav holds through a `view-transition-name` set only while the route changes | Out 120 ms, in 220 ms, `--ease-out` | In starts after out | Native: a new navigation jumps to the end of the current one | Nuxt skips the transition |
| M-15 | Block reveal. **Not built** (T-58) | First time each block enters the viewport | `opacity` 0 → 1, `translateY` 12px → 0 | 420 ms, `--ease-out` | 60 ms per block in a section | One-shot | Visible |
| M-16 | Anchors | Click on an anchor link | Native `scroll-behavior: smooth` (only with no-preference); in flight, "Experience" goes to the first role | Browser native | None | A new click replaces the scroll | Instant jump |
| M-17 | Nav indicator | The section on screen changes | `transform` (translate + `scaleX`) and `opacity` of a 2px coral line under the active link | 220 ms (no slide on first placement); `opacity` 120 ms; `--ease-out` | None | Reverses from the current value | Instant |
| M-18 | Card readout | The plane reaches the camera. The first card does not wait and does not count (spec 002) | Period and Duration: `opacity` 0 → 1, `translateY` 6px → 0; Duration counts from 0 once | Cells 220 ms `--ease-out`; count 700 ms after 160 ms, `1-(1-t)^4` | Cell 1 at 100 ms, cell 2 at 160 ms | The count does not repeat or block input | Final value at once |
| M-19 | Time chart | The plane reaches the camera. The first card's chart is drawn from the first frame (spec 002) | `scaleX` 0 → 1 of each bar (left origin) and `opacity` of the today line | Bar 420 ms; today line 220 ms after 450 ms; `--ease-out` | Other roles first, the card's role last (120 ms + 80 ms per place) | Reverses | Bars drawn |
| M-20 | Arrival mark | The glide from a click on Work, Tools or Contact stops (also on pressing the link of the section on screen, and on opening at `/#work`, `/#tools`, `/#contact`) | `scaleX` 0 → 1 and `opacity` 1 → 0 of a coral line (0.075em) under the heading, out of the flow. `utils/nav/spy.ts` sets and removes `data-arrived` | 1900 ms: draws 400, holds 1100, fades 400; `--ease-out` for draw and fade | None | Wheel, touch or key before the glide stops cancels it; another nav click moves it; the same link restarts it | Still line for the same 1.9 s |
| M-21 | Work stack pulse (spec 002) | With M-10 as the stack settles; alone if the stack was already in view when the script arrived | `opacity` 0 → 1 → 0 of a coral layer on each plate | 420 ms per plate, `--ease-out` | Bottom to top, every 120 ms; with M-10, from 600 ms | A new pick restarts it on that stack | No pulse; none with forced colors |
| M-22 | The closing sentence, or the question without it (spec 002) | First time half of what can show is visible and the page still for 150 ms, only if it was out of view before; at once if focus reaches it | `translateY` of each line from below its own edge (100 % + 0.4em) to 0, clipped | 700 ms (`--dur-stack`), `--ease-out` | 120 ms between the question's two lines; the sentence rises as one | One-shot | Visible |
| M-23 | `/versions`: the capture comes up from depth (spec 002) | Scroll (`animation-timeline: view()`), from entry to 45 % of cover | `translateZ` −260px and a rotation → flat, with its sheets | Scroll-linked, `linear` | None | Follows the scroll both ways | Still; also without `animation-timeline` |
| M-24 | 404 plane stack (spec 002) | On load; then a fine pointer | `translate` of each plane | 700 ms; lean 220 ms; `--ease-out` | 60 ms between planes | The lean continues from where it is | Open and still |
| M-25 | About code portrait (spec 002) | First time ≥ 30 % visible, only if out of view before; then pointer, finger, click or button | The portrait is written top down on a canvas; a round lens uncovers the photo | 1800 ms, ease-out; the lens follows the pointer | None | The lens continues from where it is | Complete at once; the lens jumps. The button is not animated from the keyboard |
| M-26 | The answer to the sentence (spec 002) | The message was accepted | `opacity` 0 → 1 and `translateY` 14px → 0; the line under a blank changes color and thickness at once or over 220 ms | 420 ms (`--dur-long`), `--ease-out` | None | "Write another" goes back at once | Instant |
| M-27 | The dot on the request path of Tools (spec 002) | Scroll (`animation-timeline: view()`), 20 % to 56 % of cover | `translate` of an 8px dot along each line | Follows the scroll, `linear` | One line after another | Follows the scroll both ways | No dot with reduced motion or without scroll timelines |

## Motion without an ID

- The year behind the flight cards: `opacity` and a 16px rise that follow the camera (spec 002, AC-117).
- Profundidad: the lines and light redraw with the camera and pointer (about 130 ms of easing); the canvas fades in over 420 ms. On touch, the still gradient fades in once (1.2 s). The first card's lean is part of this.
- The depth ruler fill follows the camera; its labels change color over 220 ms.
- Small feedback: the palette dot shrinks on press (120 ms), and the role name's underline thickens on hover (220 ms).

**Deliberately not animated:** the palette, the skip link, the footer, Tools beyond M-27, and Contact beyond M-20, M-22 and M-26 (and M-15 once built), and anything that would follow the pointer outside the hero and the 404. Experience and Work animate only as M-02, M-03, M-18, M-19 and M-09, M-10, M-11, M-21 say.

## Process

- Before animating anything, ask whether it should be animated (`emil-design-eng`).
- After building a row, test it in Chrome with 4× CPU slowdown.
- Before each merge, run `/review-animations` on the changes and leave no finding open.
- M-10 and M-22 last 700 ms, above Emil's 300 ms rule for UI, because they are illustrative, block no input and the text changes at once. If `/review-animations` flags them, lower to 500 ms.
- Exception accepted by Ilmar on 2026-12-23: M-10 and M-21 also replay when a project is chosen with the arrow keys, despite the rule against animating keyboard-initiated actions. There are four tabs, nothing blocks and the text changes at once.
