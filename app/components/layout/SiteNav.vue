<script setup lang="ts">
import { profile } from '~/data/profile'

// Plain anchors: on the home page they scroll in place, and from /versions or the 404 page they load the
// home page at that section. The targets arrive with the sections (T-26 onwards).
// A magnifier and a key cap among the links suggest the command palette (Q6): with a mouse, a script and room.
const { toggle } = useCommandPalette()
const keys = useCommandKeys()

const links = [
  { label: 'Experience', href: '/#experience' },
  { label: 'Work', href: '/#work' },
  { label: 'Tools', href: '/#tools' },
  { label: 'Contact', href: '/#contact' },
]
</script>

<template>
  <header class="site-nav sticky top-0 z-(--z-sticky-nav) border-b border-rule bg-paper">
    <div class="site-container flex min-h-(--space-2xl) items-center justify-between gap-(--space-lg)">
      <NuxtLink to="/" class="nav-link font-display text-lg font-bold tracking-(--tracking-display)">{{ profile.name }}</NuxtLink>
      <!-- `relative`: the line below is positioned against this element (plugins/nav.client.ts). -->
      <nav aria-label="Primary" class="relative">
        <ul class="m-0 flex list-none items-center gap-(--space-lg) p-0 max-sm:gap-(--space-sm)">
          <!-- At 60rem and below only the wordmark, the color dots and the theme switch remain. -->
          <li v-for="link in links" :key="link.href" class="max-md:hidden">
            <a :href="link.href" class="nav-link">{{ link.label }}</a>
          </li>
          <li class="nav-commands">
            <button
              type="button"
              class="nav-key cursor-pointer whitespace-nowrap transition-[color,scale] duration-(--dur-micro) ease-out active:scale-97"
              title="Commands"
              aria-keyshortcuts="Meta+K Control+K"
              @click="toggle($event.currentTarget as HTMLElement)"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" /><path d="m10.6 10.6 3.4 3.4" /></svg>
              <span class="visually-hidden">Commands </span><kbd>{{ keys }}</kbd>
            </button>
          </li>
          <li><PaletteSwitch /></li>
          <li><ThemeSwitch /></li>
        </ul>
        <!-- The coral line under the link of the section on screen. The script gives it a place (--nx, --ny) and a width (--nw). -->
        <span class="nav-ind max-md:hidden" aria-hidden="true"></span>
      </nav>
    </div>
  </header>
</template>

<style scoped>
/* Among the links, because it goes places as they do; a rule parts it from the color and theme controls. */
.nav-commands {
  display: none;
  padding-right: var(--space-lg);
  border-right: 1px solid var(--color-rule);
}

/* From 40rem: in a narrower window the name, the dots and the theme switch already fill the row. */
@media (min-width: 40rem) and (hover: hover) and (pointer: fine) {
  :global(.js .site-nav .nav-commands) {
    display: list-item;
  }
}

.nav-key {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  padding-block: var(--space-xs);
  color: var(--color-ink-2);
}

.nav-key svg {
  width: 1rem;
  height: 1rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
}

/* Wide enough for "Ctrl K", so the links do not move when the name of the keys changes. */
.nav-key kbd {
  min-width: 4rem;
  padding: var(--space-3xs) var(--space-xs);
  border: 1px solid var(--color-rule);
  border-bottom-width: 2px;
  border-radius: var(--radius-card);
  font-family: var(--font-body);
  font-size: var(--text-xs);
  text-align: center;
}

@media (hover: hover) {
  .nav-key:hover {
    color: var(--color-ink);
  }

  .nav-key:hover kbd {
    border-color: var(--color-muted);
  }
}

/* A coral line grows under the link on hover and focus. */
.nav-link {
  text-decoration: none;
  padding-block: var(--space-xs);
  background: linear-gradient(var(--color-accent), var(--color-accent)) 0 100% / 0 2px no-repeat;
  transition: background-size var(--dur-short) var(--ease-out);
}

.nav-link:focus-visible {
  background-size: 100% 2px;
}

@media (hover: hover) {
  .nav-link:hover {
    background-size: 100% 2px;
  }
}

/* M-17. The line is one pixel wide and stretched with scaleX, so moving it only costs a transform. Without the
   script it has no width (--nw is unset, so scaleX(0)) and is not there; `.js` only adds the fade. It does not
   slide in from the corner on its first placement (no `data-ready` yet), only between links afterwards. */
.nav-ind {
  position: absolute;
  left: 0;
  top: 0;
  width: 1px;
  height: 2px;
  background: var(--color-accent);
  transform-origin: 0 0;
  transform: translate(var(--nx, 0px), var(--ny, 0px)) scaleX(var(--nw, 0));
  pointer-events: none;
}

.js .nav-ind {
  opacity: 0;
  transition: opacity var(--dur-micro) var(--ease-out);
}

.js .nav-ind[data-on] {
  opacity: 1;
}

.js .nav-ind[data-ready] {
  transition:
    transform var(--dur-short) var(--ease-out),
    opacity var(--dur-micro) var(--ease-out);
}

@media (forced-colors: active) {
  .nav-ind {
    background: Highlight;
  }
}
</style>
