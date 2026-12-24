<script setup lang="ts">
// The 404 (RF-16). Depth is time, and this address is not on the timeline: the number stands as a stack of
// planes that opens once and, with a mouse, leans after the pointer. All of that is decoration.
defineProps<{ missing: boolean }>()

const stack = useTemplateRef<HTMLElement>('stack')
let stop: (() => void) | undefined

onMounted(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
  const lean = (event: PointerEvent) => {
    stack.value?.style.setProperty('--px', ((event.clientX / innerWidth) * 2 - 1).toFixed(3))
    stack.value?.style.setProperty('--py', ((event.clientY / innerHeight) * 2 - 1).toFixed(3))
  }
  addEventListener('pointermove', lean, { passive: true })
  stop = () => removeEventListener('pointermove', lean)
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <div class="site-container lost">
    <!-- Back to front: the last one painted is the solid one. -->
    <div v-if="missing" ref="stack" class="stack" aria-hidden="true">
      <span v-for="i in [4, 3, 2, 1, 0]" :key="i" class="layer" :style="{ '--i': i }">404</span>
    </div>
    <p v-if="missing" class="visually-hidden">Error 404</p>
    <h1>{{ missing ? 'There’s no page here' : 'Something went wrong' }}<span class="dot">.</span></h1>
    <p class="why">{{ missing ? 'The address may be old or mistyped.' : 'Try again from the home page.' }}</p>
    <!-- A plain link, so it loads the home afresh and also works without JavaScript. -->
    <BaseButton href="/">Back home</BaseButton>
  </div>
</template>

<style scoped>
.lost {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: var(--space-md);
  min-height: calc(100svh - var(--space-2xl));
  padding-block: var(--space-2xl);
}

h1 {
  font-size: var(--text-section);
  letter-spacing: var(--tracking-h2);
}

.dot {
  color: var(--color-accent);
}

.why {
  color: var(--color-muted);
  font-size: var(--text-lead);
  margin-bottom: var(--space-md);
}

.stack {
  --step: clamp(8px, 1.6vw, 22px);
  display: grid;
  /* Room for the planes behind, which stand up and to the right. */
  padding-top: calc(var(--step) * 4);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: clamp(7rem, 26vw, 20rem);
  font-synthesis: none;
  line-height: 0.82;
  letter-spacing: var(--tracking-h1);
  user-select: none;
}

/* Filled with the paper and outlined, so each plane hides the ones behind it, like the year of the flight. */
.layer {
  grid-area: 1 / 1;
  color: var(--color-paper);
  -webkit-text-stroke: 3px color-mix(in oklab, var(--color-ink) calc(46% - var(--i) * 8%), var(--color-paper));
  paint-order: stroke fill;
  transform: translate(
    calc(var(--i) * (var(--step) - var(--px, 0) * 8px)),
    calc(var(--i) * (var(--step) * -1 - var(--py, 0) * 8px))
  );
  transition: transform var(--dur-short) var(--ease-out);
}

/* The deepest plane carries the signal. */
.layer:first-child {
  -webkit-text-stroke-color: var(--color-accent);
}

.layer:last-child {
  color: var(--color-ink);
  -webkit-text-stroke-width: 0;
}

@media (prefers-reduced-motion: no-preference) {
  .layer {
    animation: apart var(--dur-stack) var(--ease-out) calc(var(--i) * 60ms) backwards;
  }
}

@keyframes apart {
  from {
    transform: none;
  }
}

/* Forced colors would fill every digit solid, and five on top of each other are a blot. */
@media (forced-colors: active) {
  .layer:not(:last-child) {
    display: none;
  }
}
</style>
