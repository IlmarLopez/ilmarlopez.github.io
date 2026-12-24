<script setup lang="ts">
import { cvEntries } from '~/data/cv'
import { profile } from '~/data/profile'
import { socials } from '~/data/socials'

// One entry means a direct link. The menu for several languages arrives in T-39.
const [cv] = cvEntries
const mailto = `mailto:${profile.email}`
const [firstLine, lastLine] = profile.contactPrompt
</script>

<template>
  <PageSection id="contact" heading-id="contact-h" title="Contact." layout="closing">
    <!-- One span per line, so the two can rise one after the other (plugins/closing.client.ts). The outer one
         clips and stays put; the inner one moves. -->
    <p class="big"><span class="line" style="--i: 0"><span>{{ firstLine }}</span></span> <span class="line" style="--i: 1"><span>{{ lastLine.slice(0, -1) }}<span class="mark">{{ lastLine.slice(-1) }}</span></span></span></p>
    <p>
      <TextLink :href="mailto" class="mail">{{ profile.email }}</TextLink>
    </p>
    <div class="actions">
      <!-- A plain mailto: link, so it works without JS. `data-action` lets T-36 open the dialog instead. -->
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
        <TextLink :href="social.href">{{ social.label }}</TextLink>
      </li>
    </ul>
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

.mark {
  color: var(--color-accent);
}

/* M-22. The plugin marks the question only if it was still out of view: `waiting`, then `play` once the page has
   stopped. Each line comes up from under its own edge. The clip reaches past the box so no descender is cut. */
@media screen and (prefers-reduced-motion: no-preference) {
  .big[data-rise] .line {
    clip-path: inset(-0.15em -0.25em -0.25em);
  }

  .js .big[data-rise='waiting'] .line > span {
    transform: translateY(calc(100% + 0.4em));
  }

  .big[data-rise='play'] .line > span {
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
