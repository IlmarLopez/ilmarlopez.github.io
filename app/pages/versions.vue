<script setup lang="ts">
import { versions } from '~/data/versions'

// RF-15. The newest first, each as a plate that comes up from depth as it is scrolled to.
useHead({ title: PAGES['/versions'].title })
if (import.meta.server) useHead(shareHead('/versions'))

const month = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const published = (date: string | null) => (date ? month.format(new Date(date)) : null)
</script>

<template>
  <div class="site-container versions">
    <div class="intro">
      <h1>Versions<span class="dot">.</span></h1>
      <p>Every edition of this site stays online.</p>
    </div>
    <ol>
      <li v-for="(version, index) in versions" :key="version.id" class="entry" :data-status="version.status">
        <div class="stage">
          <div class="plate">
            <span class="sheet" style="--i: 2" aria-hidden="true"></span>
            <span class="sheet" style="--i: 1" aria-hidden="true"></span>
            <NuxtImg
              class="shot"
              :src="version.screenshot.src"
              :alt="version.screenshot.alt"
              :width="version.screenshot.width"
              :height="version.screenshot.height"
              :loading="index === 0 ? 'eager' : 'lazy'"
              sizes="xs:100vw sm:100vw md:700px lg:700px"
              format="webp"
            />
          </div>
        </div>
        <div class="about">
          <span class="numeral" :data-n="version.id.slice(1)" aria-hidden="true"></span>
          <p class="status">
            {{ version.status === 'current' ? 'Current' : 'Archived' }}<template v-if="published(version.date)"> · {{ published(version.date) }}</template>
          </p>
          <h2>{{ version.label }}</h2>
          <p>{{ version.stack.join(' · ') }}</p>
          <p>
            <TextLink v-if="version.status === 'current'" href="/" page>You are here</TextLink>
            <TextLink v-else :href="version.url">Visit {{ version.url.replace('https://', '') }}</TextLink>
          </p>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.versions {
  padding-block: var(--space-3xl) var(--section-gap-s);
}

.intro {
  margin-bottom: var(--space-xl);
}

h1 {
  font-size: var(--text-display-s);
  letter-spacing: var(--tracking-h1);
  line-height: 1;
  margin-bottom: var(--space-sm);
}

.dot {
  color: var(--color-accent);
}

.intro p {
  color: var(--color-muted);
  font-size: var(--text-lead);
}

ol {
  list-style: none;
  margin: 0;
  padding: 0;
}

.entry {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: var(--space-2xl);
  align-items: center;
  padding-block: var(--space-3xl);
  border-top: var(--rule-hair) solid var(--color-rule);
}

.stage {
  perspective: 1400px;
}

.plate {
  --offset: 14px;
  position: relative;
  transform-style: preserve-3d;
  /* The sheets stand up and to the right of the capture, inside its column. */
  margin: calc(var(--offset) * 2) calc(var(--offset) * 2) 0 0;
}

.sheet {
  position: absolute;
  inset: 0;
  border: var(--rule-hair) solid var(--color-rule);
  border-radius: 12px;
  background: var(--color-paper);
  transform: translate(calc(var(--i) * var(--offset)), calc(var(--i) * var(--offset) * -1));
}

.entry[data-status='current'] .sheet:first-child {
  border-color: var(--color-accent);
}

.shot {
  position: relative;
  width: 100%;
  border: var(--rule-hair) solid var(--color-rule);
  border-radius: 12px;
}

.about {
  position: relative;
  isolation: isolate;
  display: grid;
  gap: var(--space-sm);
  justify-items: start;
}

/* The version number, giant and outlined behind the words, like the year behind the cards of the flight. Drawn
   by the stylesheet, so it is neither text of the page nor read aloud. */
.numeral {
  position: absolute;
  right: 0;
  top: 50%;
  translate: 0 -50%;
  z-index: -1;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--text-year);
  font-synthesis: none;
  line-height: 1;
  color: var(--color-paper);
  -webkit-text-stroke: 3px color-mix(in oklab, var(--color-ink) 14%, var(--color-paper));
  paint-order: stroke fill;
  user-select: none;
  pointer-events: none;
}

.numeral::before {
  content: attr(data-n);
}

.status {
  color: var(--color-muted);
}

h2 {
  font-size: var(--text-section);
  letter-spacing: var(--tracking-h2);
  line-height: 1.05;
}

/* Here a link stands alone on its line, so its coral line is there at rest, not only under the pointer. */
.about .text-link {
  background-size: 100% 2px;
}

@media (max-width: 60rem) {
  .entry {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-lg);
    padding-block: var(--space-2xl);
  }
}

@media (forced-colors: active) {
  .numeral {
    display: none;
  }
}

/* The plate, sheets and all, comes up from depth as it is scrolled to. Only the scroll moves it, and only
   its transform changes. Without scroll timelines, or with reduced motion, it simply stands there. */
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .plate {
      animation-name: surface;
      animation-timing-function: linear;
      animation-fill-mode: both;
      animation-timeline: view();
      animation-range: entry 0% cover 45%;
    }
  }
}

@keyframes surface {
  from {
    transform: translateZ(-260px) rotateX(16deg) rotateY(10deg);
  }
}
</style>
