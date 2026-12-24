<script setup lang="ts">
import { experience } from '~/data/experience'

// One year per dated role, on the plane of that role (the hero is plane 0). Education has no dates, so no year.
const years = experience.flatMap((role, i) => (role.to ? [{ id: role.id, plane: i + 1, to: role.to }] : []))
</script>

<template>
  <!-- Static first: the hero, then the roles as a plain list. With the `flight` class on <html> (set before the
       first paint, never with reduced motion) the same markup becomes planes at different depths and the camera
       in plugins/journey.client.ts flies through them while you scroll. -->
  <section id="journey" class="journey" aria-labelledby="h1">
    <div class="viewport">
      <!-- The light behind the hero: a gradient that needs nothing, and over it, when the device can, the lines and the
           glow of plugins/scene.client.ts. -->
      <div class="scene" aria-hidden="true"><i class="glow" /></div>
      <!-- The year the camera is at, behind the cards. Decoration: the cards already say their dates. The digits are
           CSS generated content, so they are not text of the page. flight.ts writes them and fades them. -->
      <div class="years" aria-hidden="true">
        <i v-for="year in years" :key="year.id" :data-plane="year.plane" :data-to="year.to" />
      </div>
      <div class="world">
        <div class="plane plane--hero" style="--i: 0">
          <div class="site-container"><HeroCopy /></div>
        </div>
        <!-- The target of the Experience link. In the list it is the heading. In flight it sits pinned at the top
             left of the viewport, so the router's scroll to it moves nothing and flight.ts puts the camera on the
             first role instead. -->
        <h2 id="experience" class="exp-head">Experience.</h2>
        <!-- `data-lead` marks the card in view from the first frame: it never waits for the camera to be complete. -->
        <RoleCard v-for="(role, i) in experience" :key="role.id" :role :data-lead="i === 0 ? '' : undefined" :style="{ '--i': i + 1 }" />
      </div>
      <DepthRuler />
    </div>
  </section>
</template>

<style scoped>
/* `isolation` keeps the scene's negative z-index inside the viewport: behind the text, in front of the page. */
.viewport {
  position: relative;
  isolation: isolate;
}

.scene {
  position: absolute;
  inset: 0 0 auto;
  z-index: -1;
  height: calc(100svh - var(--space-2xl));
  overflow: clip;
  color: var(--color-ink);
  pointer-events: none;
}

/* Coral high on the right, where the roles are, and blue low on the left. They barely meet, because mixed they turn
   grey. Both end above the bottom of the box, so no edge shows. */
.scene::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(40% 62% at 92% 22%, color-mix(in oklab, var(--color-accent) 20%, transparent), transparent),
    radial-gradient(46% 42% at 40% 58%, color-mix(in oklab, var(--scene-soft-top) 60%, transparent), transparent);
}

/* The lines' script moves it with the pointer. */
.glow {
  position: absolute;
  top: -16rem;
  left: -16rem;
  width: 32rem;
  height: 32rem;
  border-radius: 50%;
  color: var(--color-accent);
  background: radial-gradient(closest-side, color-mix(in oklab, currentColor 12%, transparent), transparent);
  opacity: 0;
}

.scene :deep(canvas) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  animation: scene-in var(--dur-long) var(--ease-out);
}

/* A finger leaves no pointer to follow, so on touch the light arrives once and stays. */
@media (pointer: coarse) and (prefers-reduced-motion: no-preference) {
  .scene::before {
    animation: scene-in 1.2s var(--ease-out);
  }
}

@keyframes scene-in {
  from {
    opacity: 0;
  }
}

/* The years of the flight, in outline, behind the cards. There is room for them under the card on a tall screen and
   beside it on a wide one. On anything smaller the card fills the screen, and there is none. */
.years {
  display: none;
}

@media (min-width: 48rem) and (min-height: 56rem) and (orientation: portrait), (min-width: 75rem) and (orientation: landscape) {
  .flight .years {
    display: block;
    position: absolute;
    inset: 0;
    z-index: -1;
    container-type: size;
    pointer-events: none;
  }
}

/* The paper fill is painted over the stroke, which hides the inner contours a variable font leaves in an outline.
   It stands above the ruler, and on a tall screen it is only as tall as the room left under the card, which is
   centred in the viewport. flight.ts measures --card-height and --ruler-height. */
.years i {
  position: absolute;
  --floor: max(var(--space-2xl), var(--space-lg) + var(--ruler-height, 0px) + var(--space-xs));
  left: var(--gutter);
  bottom: var(--floor);
  font-family: var(--font-display);
  font-size: min(var(--text-year), (100cqh - var(--card-height, 30rem) - 2 * (var(--floor) + var(--space-md))) / 1.6);
  font-style: normal;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 0.8;
  letter-spacing: var(--tracking-h1);
  white-space: nowrap;
  color: var(--color-paper);
  -webkit-text-stroke: 3px color-mix(in oklab, var(--color-ink) 22%, var(--color-paper));
  paint-order: stroke fill;
  opacity: 0;
}

.years i::before {
  content: attr(data-head);
}

.years i::after {
  content: attr(data-tail);
}

/* Beside the card the year takes two rows, as large as the room between the page margin and a 44rem card
   (RoleCard) allows. */
@media (orientation: landscape) {
  .years i {
    font-size: min((50cqw - 22rem - var(--gutter)) / 1.15, 42cqh);
  }

  .years i::before,
  .years i::after {
    display: block;
  }
}

/* flight.ts sets it when the year would come out smaller than the name. */
.years[data-cramped] {
  visibility: hidden;
}

/* Forced colors paint the fill in the text color, which would turn the outlines into solid digits. */
@media (forced-colors: active) {
  .flight .years {
    display: none;
  }
}

.exp-head {
  width: min(44rem, calc(100% - var(--gutter) * 2));
  margin: var(--space-xl) auto var(--space-lg);
  font-size: var(--text-section);
  font-weight: 700;
  line-height: 1.02;
  letter-spacing: var(--tracking-h2);
}

/* The flight. The script sets --x, --y, --z, --o and --po on every plane while you scroll. */
.flight .journey {
  height: 480svh;
}

.flight .viewport {
  position: sticky;
  top: var(--space-2xl);
  height: calc(100svh - var(--space-2xl));
  overflow: clip;
  perspective: 1100px;
  perspective-origin: 76% 34%;
}

.flight .world {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
}

/* The heading stays for screen readers; the planes carry the visual story. It is also the target of #experience,
   and a link scrolls an element to (its scroll-margin-top + html's scroll-padding-top, which is --space-3xl in
   base.css) below the top. Here it is pinned at --space-2xl, so that sum must be exactly --space-2xl: then a link
   or the router scrolling to it moves nothing, and flight.ts puts the camera on the first role instead. */
.flight .exp-head {
  scroll-margin-top: calc(var(--space-2xl) - var(--space-3xl));
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.flight .plane {
  position: absolute;
  left: 50%;
  top: 50%;
  margin: 0;
  transform: translate3d(calc(-50% + var(--x, 0px)), calc(-50% + var(--y, 0px)), calc(var(--z, 0px) + var(--zi, 0px)));
  opacity: calc(var(--po, 1) * var(--pi, 1));
}

/* The first card leans toward the pointer (utils/scene/tilt.ts). Not inherited, so a move restyles one element. */
@property --rx {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}

@property --ry {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}

.flight .plane[data-lead] {
  transform: translate3d(calc(-50% + var(--x, 0px)), calc(-50% + var(--y, 0px)), calc(var(--z, 0px) + var(--zi, 0px)))
    rotateX(var(--rx)) rotateY(var(--ry));
}

/* While the hero is in front this card is small, and Chromium paints it at that size: hairlines of its chart fall
   between pixels and vanish. A turn too small to see makes it paint the card at full size and scale the picture. */
.flight .plane--hero:not([data-passed]) ~ .plane[data-lead] {
  --ry: 0.05deg;
}

/* Until the camera is set up the roles have no position, so they stay out of sight instead of piling up. */
.flight:not(.flight-ready) .plane:not(.plane--hero) {
  visibility: hidden;
}

.flight .plane--hero {
  width: 100%;
}

.flight .plane--hero .hero-copy {
  padding-block: 0;
}

/* The buttons leave with the hero: they cannot be pressed from behind the first role. */
.flight .plane--hero[data-passed] :deep(.actions) {
  visibility: hidden;
}

@media (max-width: 40rem) {
  .scene::before {
    background:
      radial-gradient(100% 34% at 88% 14%, color-mix(in oklab, var(--color-accent) 20%, transparent), transparent),
      radial-gradient(110% 34% at 10% 62%, color-mix(in oklab, var(--scene-soft-top) 60%, transparent), transparent);
  }

  .flight .viewport {
    perspective: 900px;
    perspective-origin: 60% 36%;
  }
}
</style>
