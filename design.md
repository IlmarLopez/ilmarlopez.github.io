# design.md — ilmarlopez.com v2 (locked)

Source of truth: this file, implemented in `app/assets/css/tokens.css` and `base.css` (shape "Depth Is Time", genre modern-minimal). Approved by Ilmar on 2026-11-24 from the prototype `design/hallmark/f/`. The `design/` folder (that prototype and the earlier explorations a–e, "Live System" included) was removed from the tree on 2026-11-24 to keep v2 clean; it stays in git history at `faf6eca`. To compare against the prototype, restore it temporarily with `git restore --source=faf6eca -- design/hallmark/f` and do not commit it. Change this file only with explicit approval.

## Concept
An engineer's portfolio where depth is time: the newest role stands in front, and scrolling flies the camera back through the roles that built it. Light, restrained, one accent. Not decorative, no serif, no metaphor objects.

## Tokens (OKLCH). Never hardcode colours outside tokens.
| Token | Light | Dark |
|---|---|---|
| `--color-paper` | oklch(97.5% 0.006 250) | oklch(16% 0.015 260) |
| `--color-paper-2` | oklch(94.5% 0.01 250) | oklch(20% 0.018 260) |
| `--color-paper-3` | oklch(90% 0.015 250) | oklch(26% 0.02 260) |
| `--color-ink` | oklch(20% 0.02 260) | oklch(96% 0.006 250) |
| `--color-ink-2` | oklch(32% 0.025 260) | oklch(86% 0.012 250) |
| `--color-muted` | oklch(45% 0.025 260) | oklch(74% 0.02 255) |
| `--color-rule` | oklch(86% 0.012 250) | oklch(30% 0.02 260) |
| `--color-accent` (one signal; coral by default) | oklch(66% 0.19 33) | oklch(70% 0.18 35) |
| `--color-focus` | oklch(50% 0.2 33) | oklch(76% 0.17 38) |
| `--color-error-text` (form errors) | oklch(52% 0.19 27) | oklch(76% 0.15 27) |
| `--color-field` (the closing: Contact and footer) | oklch(19% 0.02 260) | oklch(12% 0.012 260) |
| `--scene-soft-top` (top layer of the Work stack) | oklch(88% 0.04 255) | oklch(38% 0.06 255) |

**Accent palettes** (spec 002, PR G). Three sets; coral is the default and is what the tables above show. A set changes only the accent, what is written on it, the focus ring and `--scene-soft-top`; paper, ink and the graphite field never change.

| Set | `--color-accent` light / dark | `--color-accent-ink` | `--color-focus` | `--scene-soft-top` |
|---|---|---|---|---|
| Aurora | oklch(55.5% 0.21 295) / oklch(74% 0.15 295) | oklch(98% 0.01 295) / oklch(20% 0.02 260) | oklch(48% 0.22 295) / oklch(80% 0.13 295) | oklch(88% 0.09 180) / oklch(42% 0.09 180) |
| Lima | oklch(62% 0.17 136) / oklch(84% 0.19 126) | as coral | oklch(46% 0.13 138) / oklch(86% 0.18 126) | oklch(91% 0.09 105) / oklch(40% 0.07 150) |

The visitor picks one with three 12px dots (24px targets) beside the theme switch, on every width; the chosen one is ringed in ink. It is saved and applied before the first paint (`data-palette` on `<html>`). Without scripts and with forced colors the dots are not there. The favicon, the share card and the captures of `/versions` stay coral. Where this file says "coral" for a mark, a ring or a line, it means the accent in force.

`--scene-soft-side` is unused in this direction and is not ported. Dark mode: `:root[data-theme="dark"]` plus `prefers-color-scheme` unless `data-theme="light"`. Toggle stored by the user.

## Type
- Display: Rethink Sans. Body: Hanken Grotesk (Google Fonts; self-host via `@nuxt/fonts` in v2).
- Scale: `--text-display: clamp(2.75rem, 11.875vw - 2rem, 7.5rem)` (3.25rem at ≤ 30rem), `--text-display-s: clamp(2.25rem, 4vw + 0.5rem, 3.75rem)`, `--text-section: clamp(2rem, 2.5vw + 1rem, 3.5rem)`, `--text-title: clamp(1.25rem, 0.75vw + 0.875rem, 1.625rem)`, `--text-lead: clamp(1.125rem, 0.35vw + 1rem, 1.375rem)`, base 1rem. Display tracking -0.02em; the `h1` uses -0.04em.
- Labels and captions: body face, one size smaller, no caps and no tracking.

## Layout, shape, motion
- Container 1440px, gutter 64px (24px at ≤ 60rem, 16px at ≤ 40rem). Radius 4px for cards and tiles, pill for buttons. Hairline 1px rules, no shadows.
- One filled primary button: ink, or coral on the graphite field, where ink would not show (light on hover). Secondary is outline.
- Motion: `--ease-out cubic-bezier(0.16,1,0.3,1)`, durations 120/220/420ms (700ms for the illustrative moments, 500ms for a change of colors). Hero heights in `svh`. Content visible by default; hidden-at-rest states only under a `.js` class.
- Scroll: native. Anchors glide with `scroll-behavior: smooth`, only under `prefers-reduced-motion: no-preference`. A change of theme or palette opens in a circle from the control that asked for it (View Transition, `clip-path`, 500ms; the one motion that is not `transform` or `opacity`). Instant with the keyboard, with reduced motion and without support; a click made while it is open ends it and still reaches its link or button.
- `prefers-reduced-motion`: no flight, the roles are a plain list, figures show their final value at once, bars are drawn, no transitions on the Work stack.

## Signature: Depth is time (the flight)
- Static first: the hero, then the roles as a plain list. With JS and no reduced motion, the `flight` class turns it into a scene: a `.journey` runway of 480svh with a sticky viewport, `perspective: 1100px` (900px at ≤ 40rem), origin 76% 34% (60% 36% on a phone).
- Planes: the hero and the four roles, 820px apart in depth. Scroll sets `--x --y --z --o --po` on each plane. The camera dwells near each plane (easing over 0.22 to 0.78 of its slice) and eases toward the scroll with an exponential smoothing of about 90ms. Planes still ahead stay opaque so the nearer ones hide them and only their ink fades, except the first role, which keeps its full ink from the first frame; passed planes fade as a whole.
- Depth ruler at the bottom: a hairline with a coral fill, and the labels Now · Stori · Home & Media · California Web · UTT. The label of the role in front takes the ink; passed labels soften.
- On a phone the cards behind the hero sit in the band between the nav and the hero text. The offset is solved from the perspective, so any screen height works.
- Only the plane in front receives pointer and keyboard focus. Links of the planes behind stay in the page for screen readers.
- The year: behind the cards, low on the left, the last year of the role in front in giant outline digits: aligned with the depth ruler; in two rows beside the card on a wide screen (from 75rem), in one row under it on a tall one (at most `--text-year`; from 48rem wide and 56rem high). The card leaving for the next role passes in front of it. Now's year for the role that is still running; none for the hero or UTT. One at a time, only opacity and a 16px rise, following the camera. Decoration (`aria-hidden`, generated content); not shown without room for it (it would come out under 120px), with forced colors, without JS or with reduced motion.

## Signature, second layer: Profundidad (the space of the flight)
- Behind the planes, a corridor of hairlines runs to the flight's vanishing point: rails, and a frame every 410px that comes forward as the camera moves. Ink at 20%, drawn on a 2D canvas. No WebGL and no library.
- The pointer: lines within about 110px bend up to 18px aside and turn coral, a coral light at 12% follows with a 130ms delay, and the first card leans 3 degrees at most. The lean is gone by the time the card is in front. The system cursor does not change.
- Lines never cross text: none within 16px of the name, the sentence, the buttons or the ruler, and they fade over the next 96px.
- Nothing loops. It draws when the pointer, the scroll, the size or the theme change, and stops.
- Fallback: a still gradient, coral high on the right and `--scene-soft-top` low on the left. It is always there, without JS too. It is all you see on touch (where it fades in once, 1.2s), with reduced motion, below 48rem, with data saver, or with fewer than 4 cores or 4GB. With a fine pointer and a weak device the card still leans.

## Role cards (drawing sheets)
- A type-set monogram (St, HM, CW, UTT; the newest is filled), the name, the role, and a state: "Active" with the one coral dot on the page that means live, "Ended", or "Education". The name of the live role links to `https://www.storicard.com/` in a new tab; no other card links out.
- Summary, then a readout: **Period** and **Duration**. Duration is a real figure computed from the dates, counting the first and the last month, and it counts up once when the plane arrives (700ms). The first card is the exception: it is complete in the first frame and does not count. Screen readers get the final value only.
- Timeline: a small chart with a row per role on one shared scale (January 2017 to today), newest first. The role the card is about is in ink with its name in bold; the others are grey. A coral hairline marks today. One hairline per January; years labelled every second year (every third on a phone). Behind roles draw first, the card's own bar last; on the first card everything is drawn from the start.
- UTT has no dates, so it has no readout and no chart.

## About: the code portrait (spec 002, PR I)
- Heading and copy on the left, the portrait on the right, centred on each other; stacked at ≤ 60rem. The copy is light (`--color-ink-2`, up to 1.5rem) with the role and what gets built in bold ink. A small underlined "Show the photo" under it.
- The portrait is the cut-out photograph written with lines of sample Go and Python: the letters are windows onto a toned copy in the ink of the theme, with a thin outline in the accent. No frame, card or caption; shoulders and base fade out, so no rectangle shows.
- It is written from the top down the first time it is seen (1.8s). A mouse, or a finger moving across it, opens a round lens onto the photograph; a click, a tap or the button shows it. On a light page only the face, hair to chin, becomes the photograph, fading into the drawing, so the outline and the shoulders stay written; on a dark page the whole photograph shows.
- The page ships the plain photograph and the drawing is added over it. With reduced motion it is complete at once; without scripts, in print and with forced colors the photograph is what shows.

## Tools: the path of a request

- Beside "Tools.": one muted line, then four plates in a row (APIs, Compute, Workflows, Data), general layers with a few names under each, joined by hairlines. Compute carries the accent. Under them, how it is built in one sentence, the frontend list and the spoken languages.
- One column where there is not room for four (a container query at 44rem). A dot crosses each line once, tied to the scroll; nothing loops.

## Selected work: stack inspector
- Work shows public repos, and a project of my own still in design, marked as such: no link, and dashed plates with a faint accent fill instead of solid ones.
- The layers pull apart in 3D the first time 40% of the stack is in view, and again for each project picked (700ms, 60ms stagger, labels fade in after 300ms). Labels are billboards beside each layer, with a dashed guide.
- As the stack settles, a coral pulse climbs it once, from the bottom layer up (420ms per plate, 120ms apart). Nothing loops, nothing follows the pointer and nothing moves at rest.
- A stack is never closed in front of the visitor: one already on screen when the script arrives stays open and only pulses. With reduced motion, without scripts and in print it is open and still; forced colors have no pulse.
- The drawing (diamond, guide, widest label) always fits its stage: the stack is sized from the stage width with container units, shrinks if it must, and is centred as one piece on one column.

## The closing
- Contact and the footer are one graphite field, edge to edge, in both themes; a hairline sets the footer apart. "Contact." is a heading like the others, the same size and ink. The question takes the width of the page, one line per half (`clamp(3.25rem, min(10vw, 16vh), 10rem)`), with its question mark in coral. The email grows with it, the button is coral and so are the focus rings.
- **The sentence** (spec 002). With a script and a key, the question steps back to a one-line muted heading with "Finish this.", and the large type is a sentence to complete: "Hi Ilmar, I’m ___. I want to build ___. Write me at ___." (`clamp(2.125rem, min(5.4vw, 9vh), 5rem)`). Blanks are underlined, their examples muted and what is typed a lighter accent; the focused blank's line is thicker, in the accent, instead of a ring. Above the buttons a line says what can be sent. "Send email →" is the one filled pill; "Send on WhatsApp" is outlined beside it, and its line takes the accent once the name and the idea are written. The "Say hi" button gives way to it, and the email (with "Copy"), CV and socials sit under a hairline. A long name or address gets smaller, down to 16px; the message takes more lines. Sent, the sentence is replaced by the answer. Without a script or key and in print, the section is the question and "Say hi".
- The sentence, or the question without it, rises into place the first time it is seen, once the page has stopped: it comes up from under its own edge (700ms; the question's two lines 120ms apart). Timed, not tied to the scroll. One already on screen when the script arrives is never hidden. With reduced motion, without scripts and in print it is there and still.

## Versions and 404 (spec 002, PR F)
- `/versions`: "Versions." and one line, then each edition newest first: its capture as a plate with two sheets behind (the current one's back sheet in coral), and beside it the status, the name, the stack and one link, with its number giant and outlined behind, like the year of the flight. The plate comes up from depth as it is scrolled to (scroll timeline, `transform` only); that is the page's one scroll pattern. The links keep their coral line at rest.
- 404: five planes of "404" standing up and to the right, the deepest outlined in coral and the front one solid. They open once (700ms, 60ms apart) and, with a mouse, lean after the pointer. One sentence, one line under it and "Back home".
- Between routes the old page fades out (120ms) and the new one fades up 8px (220ms) while the nav holds.
- With reduced motion all of it is still. With forced colors the numbers and the back planes are gone.

## Say hi
- A conversation, with no photograph: on the second paper, questions as bubbles on the left (third paper), answers on the right. An empty answer has a plain grey edge; written, it takes the accent's edge and tint. Sheet and bubbles round at 20px (`--radius-bubble`), with the small 4px corner on the speaking side. Quick answers are outlined pills. A second light of the accent sits in the lower right of the thread.
- A native `<dialog>`. It arrives from slightly behind (220ms in, 120ms out). On Send, the form recedes toward the hero's vanishing point and the same conversation stays in its place, with the two sides and the rules of the form: the question, the message as the visitor's own bubble, and small under it a paper plane with "Sending…". Sent, one thing at a time: the plane flies off, a check is drawn where it was with "Sent", typing dots on the left, the answer as a bubble, and last "Close" and "Write another". Every part has its place from the start, so nothing moves. No mark stands in the middle of the conversation: the state belongs to the message. Not delivered, it says so there in the error color, with "Try again" and "Edit". In the form, a finished answer gets a small tick in the accent beside it.
- A coral progress line along the top edge while the request is in flight. Fields have a visible label, a reserved helper line that the error replaces, and a 52px control; the focus ring is ink. No Cancel button: the close control and Esc do it. Errors keep the data and offer the `mailto`.
- On a phone it is a sheet from the bottom edge that rides above the keyboard (`--kb` and `--vvh` come from `visualViewport`).

## Command palette (spec 002, PR H)
- ⌘K or Ctrl+K opens and closes it on every page. A native modal `<dialog>`, 35rem wide, 12vh from the top: a search field over a list in three groups (Navigate, Actions, Links). The selected command has the accent bar on its left and the second paper behind it. Nothing in it is animated (M-13), and a theme or color chosen there changes at once.
- A command that has a link on the page follows that link, so it behaves as the link does.
- It is suggested in two places, only where there is a mouse and a script: a magnifier with a small "⌘K" key cap in the nav, after the section links and parted from the color dots and theme switch by a thin rule (from 40rem, no pill, named "Commands" in its tooltip) and "Commands ⌘K" in the footer. "Ctrl K" away from Apple systems; clicking either opens the palette.
- **Skip link:** "Skip to content", the first Tab stop on every page, an ink pill at the top left that is out of sight until focused.

## Sections
Hero and Experience (the flight) · About · Selected work (two public repos and one project in design, in the stack inspector) · Tools (the path of a request, how it is built, the frontend tools) · Contact (Say hi dialog → Web3Forms, `me@ilmarlopez.com`, CV) · Footer (All versions, Version 1 archived).

## Content rules
- No internal Stori projects; public GitHub repos, and a project of my own in design marked as such.
- Socials: GitHub, LinkedIn, DEV, CodePen. Photo `/img/hero/me_v3-cut.webp` (About, whose code portrait is also the share card) and `me_v3.webp` (search data), both without the room behind. CV `/files/Ilmar-Lopez-CV.pdf` (PDF, 1 page), opened in a new tab; the old `/files/cv-en.pdf` redirects to it.
- Never invent metrics, clients or links; use `TODO(ilmar): ...`.

## Guardrails
- Run `node .agents/skills/hallmark/scripts/sloplint.mjs <files> --genre modern-minimal`; ship clean (0 FAIL, 0 REFLEX, 0 WARN; the one ANSWERED finding F4 keeps its stamp).
- One scroll-driven pattern per page (the flight) and one pointer effect (Profundidad, in the hero only). The Work stack and its pulse are timed, not tied to the scroll: they only start when the stack comes into view. The page uses more motion primitives than Hallmark's recommended three; Ilmar accepted this when approving the `f/` prototype (git `faf6eca`).
- Tokens for all colours and fonts. Lighthouse ≥ 95 and JS budget per spec.
