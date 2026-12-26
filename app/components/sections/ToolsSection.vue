<script setup lang="ts">
import { frontend, pathLead, practice, requestPath, spokenLanguages } from '~/data/tools'
</script>

<template>
  <PageSection id="tools" heading-id="tools-h" title="Tools.">
    <div class="tools">
      <p class="lead">{{ pathLead }}</p>
      <ol class="path">
        <li v-for="step in requestPath" :key="step.layer" class="step" :class="{ main: step.main }">
          <span class="moment">{{ step.moment }}</span>
          <b class="layer">{{ step.layer }}</b>
          <span class="examples">{{ step.examples }}</span>
        </li>
      </ol>
      <p class="practice">{{ practice }}</p>
      <div class="front">
        <h3>On the frontend</h3>
        <ul>
          <li v-for="item in frontend" :key="item">{{ item }}</li>
        </ul>
      </div>
      <p class="lang">{{ spokenLanguages }}</p>
    </div>
  </PageSection>
</template>

<style scoped>
/* The path turns on the room it has, not on the window: beside the heading, on a phone or with large text. */
.tools {
  container-type: inline-size;
}

.lead {
  margin-bottom: var(--space-lg);
  font-size: var(--text-lg);
  color: var(--color-muted);
}

.path {
  --hop: var(--space-xl);
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--hop);
  view-timeline-name: --request;
}

.step {
  position: relative;
  display: grid;
  align-content: start;
  gap: var(--space-2xs);
  padding: var(--space-md);
  border: var(--rule-hair) solid color-mix(in oklab, var(--color-muted) 65%, transparent);
  border-radius: var(--radius-card);
  background: var(--color-paper-2);
}

.step.main {
  border-color: var(--color-accent);
  background: color-mix(in oklab, var(--color-accent) 14%, var(--color-paper-2));
}

.moment {
  min-height: 2lh;
  font-size: var(--text-sm);
  color: var(--color-muted);
}

.layer {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 700;
}

.examples {
  font-size: var(--text-sm);
  color: var(--color-muted);
}

.main .examples {
  color: var(--color-ink);
  font-weight: 600;
}

/* The line from the step before, and the dot that travels it. */
.step + .step::before {
  content: '';
  position: absolute;
  right: 100%;
  top: 50%;
  width: var(--hop);
  height: var(--rule-hair);
  background: var(--color-muted);
}

/* M-27. Each dot crosses its line once as the path is scrolled through, one line after another. It is tied
   to the scroll, so nothing moves at rest; without scroll timelines or with reduced motion there is no dot. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .step + .step::after {
      content: '';
      position: absolute;
      left: calc(-1 * var(--hop) - 4px);
      top: calc(50% - 4px);
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--color-accent);
      opacity: 0;
      animation: hop linear;
      animation-timeline: --request;
      animation-range: cover 20% cover 32%;
    }

    .step:nth-child(3)::after {
      animation-range: cover 32% cover 44%;
    }

    .step:nth-child(4)::after {
      animation-range: cover 44% cover 56%;
    }
  }
}

@keyframes hop {
  from { opacity: 1; translate: 0; }
  to { opacity: 1; translate: var(--hop); }
}

@keyframes drop {
  from { opacity: 1; translate: 0; }
  to { opacity: 1; translate: 0 var(--hop); }
}

@container (max-width: 44rem) {
  .path {
    grid-template-columns: minmax(0, 1fr);
    --hop: var(--space-lg);
  }

  .moment {
    min-height: 0;
  }

  .step + .step::before {
    right: auto;
    left: var(--space-lg);
    top: auto;
    bottom: 100%;
    width: var(--rule-hair);
    height: var(--hop);
  }

  .step + .step::after {
    left: calc(var(--space-lg) - 4px);
    top: calc(-1 * var(--hop) - 4px);
    animation-name: drop;
  }
}

.practice {
  max-width: 60ch;
  margin-top: var(--space-lg);
  color: var(--color-muted);
}

.front {
  max-width: 24rem;
  margin-top: var(--space-xl);
}

h3 {
  font-family: var(--font-body);
  font-weight: 400;
  font-size: var(--text-sm);
  color: var(--color-muted);
  padding-bottom: var(--space-sm);
  border-bottom: var(--rule-hair) solid var(--color-rule);
}

ul {
  list-style: none;
  margin: var(--space-md) 0 0;
  padding: 0;
  display: grid;
  gap: var(--space-xs);
  font-size: var(--text-lg);
  font-family: var(--font-display);
  font-weight: 600;
  letter-spacing: -0.01em;
}

.lang {
  margin-top: var(--space-xl);
  color: var(--color-muted);
}

@media (forced-colors: active) {
  .step + .step::before {
    background: CanvasText;
  }
}
</style>
