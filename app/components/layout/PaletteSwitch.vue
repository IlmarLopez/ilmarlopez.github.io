<script setup lang="ts">
import { PALETTES } from '~/utils/palette'

const { selected, select } = usePalette()
</script>

<template>
  <div role="group" aria-label="Accent color" class="palette-switch">
    <button
      v-for="palette in PALETTES"
      :key="palette.name"
      type="button"
      class="swatch"
      :data-option="palette.name"
      :aria-label="palette.label"
      :aria-pressed="selected === palette.name"
      @click="select(palette.name, $event)"
    ></button>
  </div>
</template>

<!-- Not scoped, like ThemeSwitch: the ring is chosen from <html>, so it is right before the app starts. -->
<style>
.palette-switch {
  display: flex;
}

/* A 24px target around a 12px dot. */
.palette-switch .swatch {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
}

.palette-switch .swatch::before {
  content: '';
  width: 12px;
  height: 12px;
  border-radius: 50%;
  transition: scale var(--dur-micro) var(--ease-out);
}

.palette-switch .swatch:active::before {
  scale: 0.9;
}

.palette-switch [data-option='coral']::before {
  background: var(--accent-coral);
}

.palette-switch [data-option='aurora']::before {
  background: var(--accent-aurora);
}

.palette-switch [data-option='lima']::before {
  background: var(--accent-lima);
}

:root:not([data-palette]) .palette-switch [data-option='coral']::before,
:root[data-palette='aurora'] .palette-switch [data-option='aurora']::before,
:root[data-palette='lima'] .palette-switch [data-option='lima']::before {
  outline: 2px solid var(--color-ink);
  outline-offset: 3px;
}

/* Without JS the dots would do nothing. With forced colors they would all be the same, and so would the page. */
html:not(.js) .palette-switch {
  display: none;
}

@media (forced-colors: active) {
  .palette-switch {
    display: none;
  }
}
</style>
