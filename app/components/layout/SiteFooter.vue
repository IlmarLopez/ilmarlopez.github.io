<script setup lang="ts">
import { profile } from '~/data/profile'

// The hint for the command palette (Q6): only with a mouse and a script. It names the keys of the visitor's system
// and opens the palette when clicked.
const { toggle } = useCommandPalette()
const keys = ref('⌘K')
onMounted(() => {
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) keys.value = 'Ctrl K'
})
</script>

<template>
  <footer class="footer">
    <div class="site-container footer-row">
      <!-- `#top` is the browser's own "scroll to the top" fragment: it works on every page. -->
      <a href="#top" class="wordmark">{{ profile.name }}</a>
      <ul>
        <li><TextLink href="/versions" page>All versions</TextLink></li>
        <li><TextLink href="https://v1.ilmarlopez.com">Version 1, archived</TextLink></li>
        <li class="commands">
          <button type="button" @click="toggle($event.currentTarget as HTMLElement)">Commands <kbd>{{ keys }}</kbd></button>
        </li>
      </ul>
      <small>Version 2, 2026</small>
    </div>
  </footer>
</template>

<style scoped>
/* The graphite field closes the page in both themes. A hairline sets the footer apart from Contact above it. */
.footer {
  padding-block: var(--space-xl);
  border-top: var(--rule-hair) solid color-mix(in oklab, var(--color-field-ink) 18%, transparent);
  background: var(--color-field);
  color: var(--color-field-ink);
}

.footer-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-md) var(--space-xl);
}

.wordmark {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--text-lg);
  letter-spacing: var(--tracking-display);
  text-decoration: none;
}

.commands {
  display: none;
}

@media (hover: hover) and (pointer: fine) {
  :global(.js .footer .commands) {
    display: list-item;
  }
}

.commands button {
  padding: var(--space-xs) 0;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.commands kbd {
  margin-left: var(--space-2xs);
  padding: 1px var(--space-2xs);
  border: var(--rule-hair) solid color-mix(in oklab, var(--color-field-ink) 30%, transparent);
  border-radius: var(--radius-card);
  font-family: var(--font-body);
  font-size: var(--text-xs);
}

ul {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-lg);
  list-style: none;
  margin: 0;
  padding: 0;
  font-size: var(--text-sm);
}

small {
  color: var(--color-field-muted);
  font-size: var(--text-sm);
}

/* On the graphite field the ring uses the accent coral: it has more contrast there than --color-focus. */
.footer :focus-visible {
  outline-color: var(--color-accent);
}
</style>
