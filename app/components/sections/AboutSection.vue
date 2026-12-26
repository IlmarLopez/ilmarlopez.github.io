<script setup lang="ts">
import { profile } from '~/data/profile'

/** A paragraph cut where its bold words start and end; the odd pieces are the bold ones. */
const marked = new RegExp(`(${profile.aboutStrong.join('|')})`)
const paragraphs = profile.about.map((paragraph) => paragraph.split(marked))
</script>

<template>
  <!-- The words on the left and, on the right, the portrait written in code (M-25). The page ships the plain cut-out
       photograph; plugins/portrait.client.ts draws over it, and shows the button that toggles it. -->
  <PageSection id="about" heading-id="about-h" title="About." layout="aside">
    <div class="copy">
      <p v-for="(pieces, index) in paragraphs" :key="index"><template v-for="(piece, at) in pieces" :key="at"><strong v-if="at % 2">{{ piece }}</strong><template v-else>{{ piece }}</template></template></p>
    </div>
    <button type="button" class="peek" data-portrait-toggle hidden>Show the photo</button>

    <template #aside>
      <figure class="portrait" data-portrait>
        <div class="art">
          <img src="/img/hero/me_v3-cut.webp" width="800" height="1000" loading="lazy" decoding="async" alt="Ilmar Lopez looking at the camera, in a black shirt">
          <canvas aria-hidden="true" />
        </div>
        <span class="ring" aria-hidden="true" />
      </figure>
    </template>
  </PageSection>
</template>

<style scoped>
.copy {
  display: grid;
  gap: var(--space-lg);
  max-width: 34rem;
}

.copy p {
  font-size: clamp(1.125rem, 0.6vw + 0.95rem, 1.5rem);
  line-height: 1.6;
  color: var(--color-ink-2);
  text-wrap: pretty;
}

.copy strong {
  font-weight: 600;
  color: var(--color-ink);
}

.peek {
  position: relative;
  justify-self: start;
  font-size: var(--text-sm);
  color: var(--color-muted);
  text-decoration: underline;
  text-underline-offset: 0.25em;
  cursor: pointer;
}

/* A finger's worth of target around the words, which look the same. */
.peek::after {
  content: '';
  position: absolute;
  inset: -0.75rem -0.5rem;
}

.peek:hover {
  color: var(--color-ink);
}

.portrait {
  position: relative;
  width: 100%;
  max-width: 36rem;
  margin: 0;
  justify-self: end;
  aspect-ratio: 4 / 5;
}

/* No rectangle: the sides and the foot dissolve into the page. */
.art {
  position: absolute;
  inset: 0;
  mask-image: linear-gradient(90deg, transparent, var(--color-ink) 24%, var(--color-ink) 76%, transparent), linear-gradient(var(--color-ink) 52%, transparent 98%),
    radial-gradient(ellipse 70% 74% at 50% 40%, var(--color-ink) 62%, transparent 100%);
  mask-composite: intersect;
  touch-action: pan-y;
}

.art img,
.art canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

/* The plain photograph, with the same oval as the drawn one (utils/about/portrait.ts). */
.art img {
  object-fit: cover;
  mask-image: radial-gradient(ellipse 39% 59.2% at 50% 42.4%, var(--color-ink) 76%, transparent 100%);
}

.art canvas {
  opacity: 0;
}

/* The photograph stays in the tree for assistive technology; only its paint gives way to the drawing. */
.portrait[data-ready] .art {
  cursor: crosshair;
}

.portrait[data-ready] img {
  opacity: 0;
}

.portrait[data-ready] canvas {
  opacity: 1;
}

.ring {
  position: absolute;
  left: 0;
  top: 0;
  width: var(--d, 0);
  height: var(--d, 0);
  margin: calc(var(--d, 0px) / -2) 0 0 calc(var(--d, 0px) / -2);
  border: 2px solid var(--color-accent);
  border-radius: 50%;
  pointer-events: none;
  opacity: 0;
}

@media (max-width: 60rem) {
  .portrait {
    justify-self: center;
    max-width: 30rem;
  }
}

/* On paper and with forced colors the drawing would be lost: the photograph is what shows. */
@media print {
  .portrait[data-ready] img { opacity: 1; }
  .portrait[data-ready] canvas, .ring { display: none; }
  .peek { display: none; }
}

@media (forced-colors: active) {
  .portrait[data-ready] img { opacity: 1; }
  .portrait[data-ready] canvas, .ring { display: none; }
  .peek { display: none; }
}
</style>
