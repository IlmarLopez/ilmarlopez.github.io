<script setup lang="ts">
import { cvEntries } from '~/data/cv'
import { profile } from '~/data/profile'
import { socials } from '~/data/socials'

// One entry means a direct link. The menu for several languages arrives in T-39.
const [cv] = cvEntries
const mailto = `mailto:${profile.email}`
const [firstLine, lastLine] = profile.contactPrompt
// Without a key nothing can be sent, so the sentence stays away and the section is the question and the links.
const canSend = useRuntimeConfig().public.web3formsKey.trim().length > 0
// Says whom it writes to, out of context too; it starts with the words on the button, so voice control finds it.
const whatsappName = `Send on WhatsApp to ${profile.name}`
</script>

<template>
  <PageSection id="contact" heading-id="contact-h" title="Contact." layout="closing">
    <!-- One span per line, so the two can rise one after the other (plugins/closing.client.ts). The outer one
         clips and stays put; the inner one moves. With the sentence the question is its heading, on one line. -->
    <div class="ask">
      <p class="big"><span class="line" style="--i: 0"><span>{{ firstLine }}</span></span> <span class="line" style="--i: 1"><span>{{ lastLine.slice(0, -1) }}<span class="mark">{{ lastLine.slice(-1) }}</span></span></span></p>
      <p class="finish">Finish this.</p>
    </div>

    <!-- The sentence to complete (M-26). plugins/contact.client.ts drives it: this section never hydrates. There
         is no submit button on purpose, so the browser can never send the form by itself. -->
    <form class="say" novalidate :data-nokey="canSend ? undefined : ''">
      <div class="compose">
        <p class="sentence"><span class="line" style="--i: 0"><span>Hi {{ profile.name.split(' ')[0] }}, I’m <span class="keep"><span class="blank"><span class="mirror" aria-hidden="true">your name</span><input name="name" type="text" size="1" maxlength="60" autocomplete="name" enterkeyhint="send" placeholder="your name" aria-label="Your name"></span>.</span> I want to build <span class="keep"><span class="blank wraps"><span class="mirror" aria-hidden="true">an API, an app</span><textarea name="message" rows="1" cols="1" maxlength="600" enterkeyhint="send" placeholder="an API, an app" aria-label="What you want to build"></textarea></span><span class="dot">.</span></span> Write me at <span class="keep"><span class="blank"><span class="mirror" aria-hidden="true">your email</span><input name="email" type="email" size="1" maxlength="254" autocomplete="email" enterkeyhint="send" placeholder="your email" aria-label="Your email"></span>.</span></span></span></p>
        <!-- The honeypot: a checkbox no person can reach or see, as in the dialog. -->
        <input class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="row">
          <!-- Above the buttons, next to the blank it speaks about. -->
          <p id="say-status" class="status" role="status">Fill the blanks. WhatsApp doesn’t need your email.</p>
          <button type="button" class="send" >Send email →</button>
          <!-- A link, so it opens with no pop-up to block. plugins/contact.client.ts writes what is in the blanks into it. -->
          <a class="wa" :href="`${profile.whatsapp}?text=${encodeURIComponent('Hi Ilmar')}`" target="_blank" rel="noopener" :title="whatsappName" :aria-label="whatsappName">Send on WhatsApp</a>
        </div>
      </div>
      <div class="done" tabindex="-1">
        <p class="sentence">Sent. Talk soon, <span class="done-name" />. I’ll answer at <span class="done-email" />.</p>
        <button type="button" class="again">Write another</button>
      </div>
    </form>

    <div class="ways">
      <p class="mailrow">
        <TextLink :href="mailto" class="mail">{{ profile.email }}</TextLink>
        <button type="button" class="copy" :data-copy="profile.email">Copy</button>
      </p>
      <div class="actions">
        <!-- A plain mailto: link, so it works without JS. `data-action` lets the dialog open instead. -->
        <BaseButton :href="mailto" data-action="say-hi" variant="accent">Say hi</BaseButton>
      </div>
      <ul class="socials">
        <li>
          <!-- The PDF opens in a new tab and has no `download` attribute (Q2). -->
          <TextLink :href="cv.href" target="_blank" rel="noopener">
            CV <small>{{ cv.detail }}</small>
          </TextLink>
        </li>
        <li v-for="social in socials" :key="social.id">
          <TextLink :href="social.href" :title="social.name" :aria-label="social.name">{{ social.label }}</TextLink>
        </li>
      </ul>
    </div>
  </PageSection>
</template>

<style scoped>
/* The last thing on the page, as wide as the page. The height also caps it, so the whole closing fits a screen. */
.big {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: clamp(3.25rem, min(10vw, 16vh), 10rem);
  line-height: 0.95;
  letter-spacing: var(--tracking-h1);
  max-width: none;
}

.line,
.line > span {
  display: block;
}

/* The question changes size between screen and print. Reduced motion gives everything a short transition, which
   would leave the screen size until the next frame is drawn. */
.big,
.big * {
  transition-property: none;
}

.mark {
  color: var(--color-accent);
}

/* M-22. The plugin marks the question, or the sentence when there is one, only if it was still out of view:
   `waiting`, then `play` once the page has stopped. Each line comes up from under its own edge. The clip reaches
   past the box so no descender is cut. */
@media screen and (prefers-reduced-motion: no-preference) {
  :is(.big, .sentence)[data-rise] .line {
    clip-path: inset(-0.15em -0.25em -0.25em);
  }

  .js :is(.big, .sentence)[data-rise='waiting'] .line > span {
    transform: translateY(calc(100% + 0.4em));
  }

  :is(.big, .sentence)[data-rise='play'] .line > span {
    animation: rise var(--dur-stack) var(--ease-out) calc(var(--i) * 120ms) backwards;
  }
}

@keyframes rise {
  from {
    transform: translateY(calc(100% + 0.4em));
  }
}

.mail {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: clamp(var(--text-xl), 3.4vw, 3rem);
  overflow-wrap: anywhere;
}

/* The sentence and what only it uses stay out of the page until the rules under the next <style> bring them. */
.finish,
.say,
.copy {
  display: none;
}

.ways {
  display: contents;
}

/* Over the sentence: while it waits under its line (M-22) it is out of sight but still lies where these are. */
.mailrow,
.socials {
  position: relative;
  z-index: 1;
}

.sentence {
  max-width: 17.5em;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: clamp(2.125rem, min(5.4vw, 9vh), 5rem);
  line-height: 1.34;
  letter-spacing: var(--tracking-h2);
}

.keep {
  white-space: nowrap;
}

/* A blank is as wide as what is in it: a hidden copy of the text gives it the size and the field lies over it. */
.blank {
  position: relative;
  display: inline-block;
  max-width: calc(100% - 0.4em);
  vertical-align: top;
}

.blank::after {
  content: '';
  position: absolute;
  inset: auto 0 0.08em 0;
  border-bottom: 3px solid color-mix(in oklab, var(--color-field-ink) 30%, transparent);
  pointer-events: none;
  transition: border-color var(--dur-short) var(--ease-out);
}

.blank[data-ok]::after {
  border-color: var(--color-accent);
}

.blank[data-bad]::after {
  border-bottom-style: dashed;
  border-color: var(--color-field-ink);
}

/* A name or an address longer than the line gets smaller (--fit, from the plugin) so it is read whole; what you
   want to build takes more lines instead. */
.mirror,
.blank :is(input, textarea) {
  padding: 0 0.06em 0 0;
  font-size: calc(1em * var(--fit, 1));
  line-height: calc(1.34em / var(--fit, 1));
  white-space: pre;
  /* The plugin measures right after it changes --fit. Reduced motion gives everything a short transition, which
     would hand it the old size. */
  transition: none;
}

.mirror {
  display: block;
  min-width: 1ch;
  visibility: hidden;
}

.blank :is(input, textarea) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  border: 0;
  background: transparent;
  font-family: inherit;
  font-weight: inherit;
  letter-spacing: inherit;
  /* Lighter than the accent, so that it still reads when a long address makes it small. */
  color: color-mix(in oklab, var(--color-accent) 75%, var(--color-field-ink));
}

/* The line under a blank is its focus ring: thicker and in the accent. A box around a word this large would read
   as part of the sentence. With forced colors the usual ring is there as well. */
.blank:focus-within::after {
  border-bottom-width: 6px;
  border-color: var(--color-accent);
}

.blank[data-bad]:focus-within::after {
  border-color: var(--color-field-ink);
}

.blank :is(input, textarea):focus-visible {
  outline: none;
}

@media (forced-colors: active) {
  .blank :is(input, textarea):focus-visible {
    outline: 2px solid;
  }
}

/* Room to the right of the text. Safari scrolls a field to its caret before the field has grown with the letter
   just typed, and does not scroll it back while it has the focus: the start of the word stays out of sight. */
.blank input {
  width: calc(100% + 0.5em);
}

.wraps .mirror,
.blank textarea {
  overflow: hidden;
  resize: none;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* A name or an address too long even at the smallest size: the field scrolls while it is typed in, and once left
   it is shown whole, over several lines, by the copy that measured it. */
.blank[data-over] .mirror {
  line-height: 1.34;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.blank[data-over] input {
  line-height: 1.34;
}

.blank[data-over]:not(:focus-within) .mirror {
  visibility: visible;
  color: color-mix(in oklab, var(--color-accent) 75%, var(--color-field-ink));
}

.blank[data-over]:not(:focus-within) input {
  color: transparent;
}

.blank ::placeholder {
  color: var(--color-field-muted);
  opacity: 1;
}

/* Over several lines the blank is as wide as the column, and its full stop would be left far to the right. */
.blank[data-long] + .dot {
  display: none;
}

.hp {
  display: none;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-md) var(--space-xl);
  margin-top: var(--space-lg);
}

.send,
.again,
.copy,
.wa {
  cursor: pointer;
  border: var(--rule-hair) solid color-mix(in oklab, var(--color-field-ink) 30%, transparent);
  border-radius: var(--radius-pill);
  background: transparent;
  color: inherit;
}

.send {
  min-width: 15rem;
  min-height: var(--space-2xl);
  padding-inline: var(--space-xl);
  border-color: var(--color-accent);
  background: var(--color-accent);
  color: var(--color-accent-ink);
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--text-lg);
  transition: background-color var(--dur-micro) var(--ease-out), border-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out), scale var(--dur-micro) var(--ease-out);
}

/* Enough is written for WhatsApp, which needs no address. The shadow thickens the line without moving anything. */
.wa[data-ready] {
  border-color: var(--color-accent);
  box-shadow: inset 0 0 0 1px var(--color-accent);
}

.wa {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--space-2xl);
  padding-inline: var(--space-xl);
  text-decoration: none;
  transition: border-color var(--dur-micro) var(--ease-out), scale var(--dur-micro) var(--ease-out);
}

.send:active,
.wa:active {
  scale: 0.97;
}

@media (hover: hover) {
  .send:hover {
    border-color: var(--color-field-ink);
    background: var(--color-field-ink);
    color: var(--color-field);
  }

  .again:hover,
  .copy:hover,
  .wa:hover {
    border-color: var(--color-field-ink);
  }
}

/* Off only while the message is on its way. */
.send:disabled {
  cursor: progress;
  border-color: color-mix(in oklab, var(--color-field-ink) 30%, transparent);
  background: color-mix(in oklab, var(--color-field-ink) 14%, var(--color-field));
  color: var(--color-field-muted);
}

.status {
  flex-basis: 100%;
}

.status :deep(a) {
  color: var(--color-field-ink);
}

.again,
.copy {
  padding: var(--space-xs) var(--space-md);
  font-size: var(--text-sm);
}

.again {
  margin-top: var(--space-xl);
}

.done {
  display: none;
}

.done-name {
  color: var(--color-accent);
}

.done-email {
  overflow-wrap: anywhere;
}

/* M-26. The answer takes the place of the sentence. */
.say[data-state='sent'] .compose {
  display: none;
}

.say[data-state='sent'] .done {
  display: block;
  animation: answer var(--dur-long) var(--ease-out);
}

@keyframes answer {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}

@media (max-width: 40rem) {
  .send,
  .wa {
    width: 100%;
  }
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-md);
  margin-top: var(--space-xl);
}

.socials {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-xs) var(--space-lg);
  list-style: none;
  padding: 0;
  margin: 0;
}

.socials small {
  margin-inline-start: var(--space-2xs);
  font-size: var(--text-sm);
  color: var(--color-field-muted);
}
</style>

<style>
/* With a script and a key the question steps back to a heading and the sentence takes its place. Without either,
   and in print, the section is the question, the email and "Say hi". */
@media screen {
  .js #contact:has(.say:not([data-nokey])) {
    .say {
      display: block;
    }

    .ask {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: var(--space-2xs) var(--space-sm);
    }

    .big,
    .finish {
      display: block;
      font-family: var(--font-display);
      font-weight: 700;
      font-size: var(--text-xl);
      line-height: 1.2;
      letter-spacing: var(--tracking-display);
      color: var(--color-field-muted);
    }

    .big :is(.line, .line > span) {
      display: inline;
    }

    .ways {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-md) var(--space-xl);
      margin-top: var(--space-lg);
      padding-top: var(--space-lg);
      border-top: var(--rule-hair) solid color-mix(in oklab, var(--color-field-ink) 18%, transparent);
    }

    .mailrow {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-sm);
    }

    .mail {
      font-size: clamp(var(--text-xl), 2.4vw, 2.125rem);
    }

    .copy {
      display: inline-block;
    }

    .actions {
      display: none;
    }
  }
}
</style>
