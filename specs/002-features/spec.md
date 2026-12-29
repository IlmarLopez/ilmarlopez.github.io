# Spec 002: features after the launch

Everything added to the site after the v2 launch ([spec 001](../001-site/spec.md)). Delivered and live. Each feature had its own plan, approved by Ilmar before the repo was edited; the dates below are those approvals.

## Scope

| Area | What it delivered |
|---|---|
| Preparation | A static build for any host and the project skills cleaned up |
| Hosting | Move to Cloudflare Pages (free plan) |
| Hero | A stronger first frame and the depth canvas behind it |
| Features | The year in the flight, the Work pulse, the full-width closing, share card and SEO, `/versions` and 404, color palettes, command palette, About code portrait, Contact as a sentence, WhatsApp |

## Changes to the base rules

- `design.md`: a palette switch, a circular reveal for theme and palette changes (instead of a 220 ms crossfade), a larger hero name (`--text-display` up to 7.5rem) and more than one scroll pattern per page.
- Spec 001: the flight is no longer "no canvas, no WebGL", and something may follow the pointer (depth canvas: 2D, no new dependencies).

## Limits

- v1 is never changed: `release/v1`, tag `v1.0.0`, `gh-pages`, `v1.ilmarlopez.com` and its Cloudflare Pages project. One exception, approved by Ilmar on 2026-12-24: the two photos on `release/v1` lost their location and other metadata (`38b07f9`).
- No photos or branches are deleted without Ilmar asking for it. On 2026-12-24 Ilmar did: merged branches and unused photos were removed. No secrets in the repo.
- Everything goes `feat/*` from `v2`, pull request to `v2`. Ilmar approves the move to `main`.

## Preparation

- **AC-101.** `npm run generate` puts the static site in `dist/`.
- **AC-102.** `/files/cv-en.pdf` answers 301 to `/files/Ilmar-Lopez-CV.pdf`, with the rule in `public/_redirects`.
- **AC-103.** An unknown URL answers 404 with `404.html`, without a catch-all rule.
- **AC-104.** Hashed assets (`/_nuxt/`, `/_nuxt/fonts/`, `/_nuxt/builds/meta/`) are cached as immutable for a year; no rule covers `/_nuxt/builds/latest.json`.
- **AC-105.** The 16 `netlify-*` skills and their entries in `skills-lock.json` are gone; the other skills are unchanged.
- **AC-106.** `choreograph` and `animation-performance` are installed, pinned to commit `82d613b` of `emilkowalski/skills`.
- **AC-107.** v1 does not change.
- **AC-108.** Superseded by the move in Hosting: it kept `netlify.toml` and the Netlify MCP server in place until the move.

## Hosting

Done on 2026-12-22: `ilmarlopez.com`, `www` and `v1` answer over HTTPS from Cloudflare Pages, `netlify.toml` and the Netlify MCP server left the repo, and Ilmar confirmed that email works. Ilmar manages DNS and the account.

## Hero

Approved 2026-12-22.

### First frame

- **AC-109.** At 1280×800 the name is 120 px tall (52 px at 390 px wide), ends in a coral dot, and its letters never touch the first card at any width of `verify:hero`. The text of the `h1` does not change.
- **AC-110.** With the flight at rest, the first card is at full ink in the first frame, with Period, Duration at its final value and the chart drawn. The cards behind keep their dimming and count when they arrive.

### Depth canvas

- **AC-111.** With few cores, little memory, data saver, less than 48rem, a touch pointer, reduced motion or no JavaScript, the code for the lines is not requested and the hero is complete over its gradient.
- **AC-112.** A capable device gets one decorative canvas that does not catch the pointer and draws at most 1.5 canvas pixels per CSS pixel. No console errors.
- **AC-113.** No line paints over the name, the sentence, the buttons or the ruler, at rest or with the pointer over it, in light and dark.
- **AC-114.** The first card tilts 3° at most and is flat once it reaches the front.
- **AC-115.** At rest no animation frame is requested. If the code does not arrive, the hero is still complete and nothing throws.

## Features

### The year in the flight

Approved 2026-12-22.

- **AC-116.** With the flight at rest, no year shows in the first frame.
- **AC-117.** With a role at the front, its last year shows behind the cards: the visitor's current year for the current role, then 2021 and 2017. UTT has no dates, so it has none. Two never show at once, and only `opacity` and `transform` change, following the camera.
- **AC-118.** The year is decoration: it is not page text, screen readers skip it, it takes no clicks and it does not cross the depth ruler. The front card does not cover it: in landscape it sits to the card's left on two lines, in portrait below it on one. It lines up with the depth ruler. Between two roles, the leaving card passes in front. It does not show without JavaScript, with reduced motion, with forced colors, in portrait under 48rem wide or 56rem tall, in landscape under 75rem wide, or when it would be less than 120 px.

### The Work pulse

Approved 2026-12-23: the opening motion (M-10, M-11) plus the pulse (M-21).

- **AC-119.** The stack opens and the pulse runs once when first seen, and again for each project picked. Picking another halfway restarts it on the new stack, with no jumps and never two at once.
- **AC-120.** The pulse climbs from the base to the top, in the accent, in light and dark, and only `opacity` and `transform` change.
- **AC-121.** Without JavaScript, with reduced motion, in print or if the script does not arrive, the stack is open and still. With forced colors there is no pulse.
- **AC-122.** The stack never closes in view, also when the page opens at `/#work`.
- **AC-123.** Labels are never clipped (AC-28), there are no new dependencies and the performance budgets hold.

### Full-width closing

Approved 2026-12-23, with an animated entrance (M-22).

- **AC-124.** Contact and the footer form one graphite field from edge to edge, in light and dark, without horizontal scroll; the question shows whole from 320 px, with the question mark in the accent.
- **AC-125.** On the graphite, text, links and button meet AA contrast, also on hover, and the focus ring is the accent.
- **AC-126.** The question rises line by line once, when it is seen and the page is still, and only `transform` changes. Without JavaScript, with reduced motion or in print it is still; it is never hidden while already in view.
- **AC-127.** "Say hi", the CV, the nav's arrival mark and the performance budgets are unchanged.

### Share card and SEO

Approved 2026-12-24. The card is graphite with name and photo only, instead of the hero capture that T-46 described. The description names neither the person nor the job, and there is no `og:site_name`, so a chat preview does not repeat itself. `me.jpg` is kept. The photo is now the one chosen for About.

- **AC-128.** The HTML of `/` has description, canonical, Open Graph, Twitter and JSON-LD without running JavaScript, once each, and they stay after hydration.
- **AC-129.** `og:image` answers 200, is 1200×630 and weighs under 600 KB.
- **AC-130.** The JSON-LD is valid and matches what the page says. Card and photo carry no metadata.
- **AC-131.** `sitemap.xml` and `robots.txt` answer 200; `robots.txt` points at the sitemap. The 404 page has neither the canonical nor the home page's data.
- **AC-132.** Lighthouse SEO of 95 or more locally, with no visible change, no new dependencies and no added JavaScript.

### `/versions` and 404

Approved 2026-12-24. v1 is only linked and photographed. v2 shows "December 2026"; v1 has no date.

- **AC-133.** `/versions` is generated with its content, v2 first, each capture in WebP with alternative text.
- **AC-134.** An address that does not exist answers 404 with the site's own page and `noindex`.
- **AC-135.** From both pages the nav leads to the home sections; on the way back, the flight, the Work stack and the closing work.
- **AC-136.** `/versions` has its own title, description and canonical, no JSON-LD, and is in the sitemap. The footer links "All versions".
- **AC-137.** AA contrast in light and dark, nothing clipped from 320 px, Lighthouse of 95 or more, and everything still with reduced motion.

### Color palettes and circular reveal

Approved 2026-12-24. Aurora is violet with a turquoise glow; lima is lime green with a yellow one.

- **AC-138.** The chosen palette is saved, survives reloads and pages, and is applied before the first paint. With no value, an invalid one or no storage, it is coral.
- **AC-139.** In light and dark, all three give 3:1 for the accent on the background and on the graphite, 4.5:1 for text on the accent and 3:1 for the focus ring on the background; axe finds no serious issues.
- **AC-140.** Changing palette or theme with a pointer reveals the new color in a circle from the control. With a keyboard, reduced motion or no View Transitions it is instant. A click during the circle is not lost.
- **AC-141.** Without JavaScript the page is coral and the dots are not there.
- **AC-142.** The hero lines take the new color without the pointer moving; from 320 px the name, the dots (24 px targets) and the theme switch fit; with forced colors there are no dots. No new dependencies, within the performance budgets.

### Command palette and skip link

Approved 2026-12-24, adding the palettes as commands and the "Skip to content" link that RF-02 asked for.

- **AC-143.** ⌘K and Ctrl+K open and close the palette on the home page, `/versions` and 404; Esc and a click outside close it and focus returns. Over "Say hi" the shortcut does nothing: Ctrl+K stays with the text field.
- **AC-144.** Typing filters, arrows wrap around, Enter and click run, each command does its job and, with no results, the palette says so.
- **AC-145.** Combobox and listbox with `aria-activedescendant`; axe finds no serious issues.
- **AC-146.** The code is not requested until first use, initial JavaScript stays at 120 KB or less, and nothing animates.
- **AC-147.** The footer hint and the nav key only show with a fine pointer and JavaScript; the nav one from 40rem, without overlapping anything. It sits between the section links and the color dots, as a magnifier and a key cap, parted from the settings by a rule.
- **AC-148.** The first Tab shows "Skip to content" and it leads to the content, also without JavaScript.

### About code portrait

Chosen by Ilmar on prototypes, 2026-12-24: the portrait written with lines of code, the office photo, and light copy with the same words and two bold phrases. The share card draws this portrait, and the JSON-LD image is the same photo.

- **AC-149.** Without JavaScript, in print, with forced colors and without canvas, the whole photograph shows, still; heading and copy on the left and portrait on the right, stacked at 60rem or less, with no horizontal scroll from 320 px.
- **AC-150.** The portrait is written once, when it first comes into view; one already in view, or with reduced motion, is complete from the start.
- **AC-151.** A pointer or a finger opens a lens onto the photo; click, tap and button show it and go back to the code. With the keyboard nothing animates, and putting a finger down to scroll does not open the lens.
- **AC-152.** The portrait repaints with the theme and the palette, also when they change while it is out of view.
- **AC-153.** Lazy photo with explicit dimensions, drawing code requested only when near, no new dependencies, within the performance budgets.
- **AC-157.** The lens shows the photograph anywhere on the portrait. With the button or a click, a light page turns only the face (hair to chin) into the photograph and keeps the outline and shoulders in code; a dark page shows the whole photograph. Changing theme while it is shown switches between the two.

### Contact as a sentence

Approved 2026-12-24, chosen on prototypes. It replaces the "Say hi" button of Contact (AC-127); the hero's "Say hi" and the command palette still open the dialog.

- **AC-158.** The finished sentence is sent through Web3Forms with the visitor's address to reply to and the message "I want to build …", and the answer names the visitor and the address.
- **AC-159.** An empty blank or a mistyped address is not sent: focus goes to it and says why. If sending fails, what was typed stays and the email address is offered.
- **AC-160.** It works with the keyboard (Enter sends, Shift+Enter is a new line) and with a screen reader, with AA contrast in the three palettes, light and dark.
- **AC-161.** No horizontal scroll from 320 px. A long message takes more lines; a long name or address gets smaller and, past the smallest size, is shown over several lines once left.
- **AC-162.** Without JavaScript, without the sending key and in print, the section is the question, the email and "Say hi". A build with the key shows the sentence from the first paint.
- **AC-163.** No new dependencies, the sending code is requested only when something is sent, and the performance budgets hold.

### WhatsApp

A link to `wa.me/526647291355`. It was by username at first, so that no phone number was published; on 2026-12-29 it changed to the number, because WhatsApp had only reserved the username and phones could not reach it. It is: with the other links, in the command palette, and as a second button under the sentence.

- **AC-164.** "Send on WhatsApp" opens the chat with the name and what is to be built already written, with whichever of the two is filled. It sends nothing by email and needs no address.
- **AC-165.** "Send email" is the one filled button. The line above the buttons says what is still needed, and that WhatsApp needs no email; the WhatsApp button is marked once the name and the idea are written. "Press Enter" is only said to a mouse.
- **AC-166.** The "Say hi" dialog offers WhatsApp too: the link carries the name and the message, whichever is filled, and sends nothing by email.
- **AC-167.** A quick answer ("An API", "A job offer", "Just saying hi") writes the message in one tap and shows which one is picked. They are off while the message holds the visitor's own words.
- **AC-168.** The structured data gives WhatsApp as a contact point (in Spanish and English), and each of the two WhatsApp links in Contact is named with whom it writes to, starting with its visible words.
- **AC-169.** The home names the site "Ilmar Lopez" (with "Ilmar López" as the other spelling), describes itself in a sentence long enough for a search result, and its icon is the "IL" monogram in SVG, ICO (16, 32, 48) and 180px for iPhone.
- **AC-170.** A project still in design (FormsNexus) has no repository link, says "Designing. Nothing to try yet." and draws its stack as a plan: dashed outlines instead of solid plates. About says the move toward Forward Deployed Engineering, without changing the job title.
- **AC-171.** Nothing empty looks wrong and everything can be found and pressed: the empty fields of "Say hi" have a grey edge, not the accent; the edge of an outlined button and of an empty field stands at least 3:1 from the page behind it; "Show the photo" takes a press 44px tall.

### The path of a request in Tools

Approved 2026-12-25.

- **AC-172.** Tools shows a request in four steps (APIs, Compute, Workflows, Data), general layers with a few examples each, in a row where there is room and in one column where there is not. A dot crosses the lines between them once, tied to the scroll (M-27): nothing moves at rest or loops, and there is no dot with reduced motion or without scroll timelines.

### The heading of Contact

Approved 2026-12-25.

- **AC-173.** "Contact." is as large as the other section headings, in the ink of the closing field.

### Forced colors and large text

Approved 2026-12-24.

- **AC-154.** With forced colors, in light and dark, the card chart keeps its three bars (the card's role in the text color, the others grey), the year lines and the today line.
- **AC-155.** With forced colors one can tell the picked project in Work, the section marked in the nav, the position on the depth ruler and the selected command.
- **AC-156.** With text at 200 % the chart's year labels do not overlap, on phone or desktop.

### "Say hi": the conversation answers

Approved 2026-12-29.

- **AC-174.** On "Send email" the form leaves and the conversation stays in its place: "What do you want to build?", the message as the visitor's own bubble, and small under it a paper plane with "Sending…". It keeps the two sides and the rules of the form. Nothing says it arrived before Web3Forms has said so. With motion, a send is shown for at least 1400 ms.
- **AC-175.** Sent: the plane flies off, a check is drawn where it was with "Sent", and the answer arrives as a bubble with the name and the address. "Close" and "Write another". With reduced motion all of it is in place at once.
- **AC-179.** Once sent, one thing happens at a time, from the top down, as in a chat: the plane, the check with "Sent", three typing dots, the answer, the buttons. The message, the answer and the buttons have their places from the start, so nothing moves.
- **AC-176.** "Write another" goes back to the form with the name and the address kept and the message empty.
- **AC-177.** In the form, a finished answer gets a small tick beside it; an empty or wrong one does not.
- **AC-178.** When it could not be sent the same view says "Not delivered" under the message, with what happened and the address. "Try again" sends it from there; "Edit" goes back to the form with everything in it.

## Checks

`npm run typecheck && npm run generate && npm run verify`. `verify:redirects` also checks the contents of `dist/_redirects` and `dist/_headers`; how a real host sends headers is checked with `curl -I` on a preview.

## Performance budgets

Initial JavaScript of 120 KB gzip or less, mobile Lighthouse of 95 or more, CLS under 0.05 and INP under 200 ms.
