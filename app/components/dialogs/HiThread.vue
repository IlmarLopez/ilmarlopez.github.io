<script setup lang="ts">
import { profile } from '~/data/profile'

// What takes the form's place once it is sent (M-12): the visitor's message as their own bubble, and the answer to
// it. The answer only says it arrived when Web3Forms has said so.
defineProps<{ status: 'sending' | 'sent' | 'failed'; name: string; email: string; message: string }>()
defineEmits<{ close: []; another: []; retry: []; edit: [] }>()

const WORDS = { sending: 'Sending…', sent: 'Sent.', failed: 'Not delivered.' }
</script>

<template>
  <div class="thread" role="group" aria-label="Your message" tabindex="-1" :data-status="status">
    <!-- One drawing for the three states: a turning ring around the paper plane, then the check, or the mark. -->
    <div class="mark" aria-hidden="true">
      <i class="burst"></i>
      <svg class="seal" viewBox="0 0 64 64">
        <circle class="ring" cx="32" cy="32" r="29" pathLength="1" />
        <path class="check" d="M20 33.5l8.5 8.5L45 25" pathLength="1" />
        <path class="bang" d="M32 20v16M32 43.5v.5" />
      </svg>
      <svg class="plane" viewBox="0 0 24 24"><path d="M21 3L3 10.5l7.5 3L13.5 21zM10.5 13.5L21 3" /></svg>
    </div>
    <p class="word" role="status">{{ WORDS[status] }}</p>

    <div class="mine">
      <p>{{ message }}</p>
    </div>

    <div class="reply" aria-live="polite">
      <p v-if="status === 'sent'" class="bubble">
        Thanks, <strong>{{ name }}</strong>. Got it, I’ll write back to <strong>{{ email }}</strong>.
      </p>
      <p v-else-if="status === 'failed'" class="bubble problem" role="alert">
        That did not go through. Your message is still here. Try again, or write to
        <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>.
      </p>
      <span v-else class="bubble dots" aria-hidden="true"><i></i><i></i><i></i></span>
    </div>

    <div v-if="status === 'sent'" class="actions">
      <BaseButton class="action" @click="$emit('close')">Close</BaseButton>
      <BaseButton class="action another" variant="quiet" @click="$emit('another')">Write another</BaseButton>
    </div>
    <div v-else-if="status === 'failed'" class="actions">
      <BaseButton class="action retry" variant="accent" @click="$emit('retry')">Try again</BaseButton>
      <BaseButton class="action edit" variant="quiet" @click="$emit('edit')">Edit</BaseButton>
    </div>
  </div>
</template>

<style scoped>
.thread {
  display: grid;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg) var(--space-lg);
}

.thread:focus {
  outline: 0;
}

.thread p {
  margin: 0;
}

.mark {
  position: relative;
  justify-self: center;
  width: 4.5rem;
  height: 4.5rem;
}

.mark svg,
.burst {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.mark svg {
  overflow: visible;
  fill: none;
  stroke: var(--color-accent);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.mark .plane {
  inset: 26%;
  width: 48%;
  height: 48%;
  stroke-width: 1.6;
  stroke: var(--color-ink);
}

.ring {
  stroke-dasharray: 1;
  transform-origin: 50% 50%;
  transform: rotate(-90deg);
}

.check {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  opacity: 0;
}

.bang {
  opacity: 0;
}

.burst {
  border: 2px solid var(--color-accent);
  border-radius: 50%;
  opacity: 0;
}

/* Sending: a quarter of the ring goes round, and the plane waits inside it. */
[data-status='sending'] .ring {
  stroke-dasharray: 0.25 0.75;
  animation: turn 900ms linear infinite;
}

[data-status='sending'] .plane {
  animation: hover 1200ms var(--ease-in-out) infinite alternate;
}

/* Sent: the plane leaves toward the back, the ring closes, the check is drawn and one ring spreads from it. */
[data-status='sent'] .ring {
  animation: draw var(--dur-long) var(--ease-out) both;
}

[data-status='sent'] .plane {
  animation: fly var(--dur-stack) var(--ease-out) both;
}

[data-status='sent'] .check {
  opacity: 1;
  animation: draw var(--dur-long) var(--ease-out) 300ms both;
}

[data-status='sent'] .burst {
  animation: burst var(--dur-stack) var(--ease-out) 420ms both;
}

[data-status='failed'] .mark svg {
  stroke: var(--hi-error);
}

[data-status='failed'] .plane {
  display: none;
}

[data-status='failed'] .bang {
  opacity: 1;
}

.word {
  text-align: center;
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.035em;
}

/* The same bubbles as the form: the visitor on the right with the accent, the answer on the left. */
.mine,
.reply {
  display: grid;
  min-width: 0;
}

.mine p,
.bubble {
  max-width: 88%;
  padding: var(--space-xs) var(--space-md);
  border-radius: var(--radius-bubble);
  overflow-wrap: anywhere;
}

.mine p {
  justify-self: end;
  /* A long message shows its first lines: it is a receipt, not the place to read it again. */
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
  overflow: hidden;
  white-space: pre-line;
  border: var(--rule-hair) solid var(--color-accent);
  border-bottom-right-radius: var(--radius-card);
  background: color-mix(in oklab, var(--color-accent) 14%, var(--color-paper-2));
}

.bubble {
  justify-self: start;
  border-bottom-left-radius: var(--radius-card);
  background: var(--color-paper-3);
}

.bubble strong {
  font-weight: 600;
}

.problem {
  border: var(--rule-hair) solid var(--hi-error);
}

.problem a {
  color: var(--color-ink);
  text-underline-offset: 3px;
}

.dots {
  display: inline-flex;
  gap: var(--space-2xs);
  padding-block: var(--space-md);
}

.dots i {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: var(--color-muted);
  animation: dot 900ms var(--ease-in-out) infinite;
}

.dots i:nth-child(2) {
  animation-delay: 150ms;
}

.dots i:nth-child(3) {
  animation-delay: 300ms;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-sm);
  margin-top: var(--space-xs);
}

.action {
  flex: 1 1 10rem;
  min-height: 52px;
  padding-inline: var(--space-md);
}

/* Each part comes forward from behind, one after another. */
.mine,
.reply > *,
.word,
.actions {
  animation: arrive var(--dur-long) var(--ease-out) both;
}

.mine {
  animation-delay: 80ms;
}

.reply > * {
  animation-delay: 160ms;
}

[data-status='sent'] .reply > * {
  animation-delay: 420ms;
}

[data-status='sent'] .actions {
  animation-delay: 560ms;
}

@media (max-width: 40rem) {
  .thread {
    padding-inline: var(--space-md);
    padding-bottom: max(var(--space-lg), env(safe-area-inset-bottom));
  }
}

@keyframes arrive {
  from {
    opacity: 0;
    transform: perspective(900px) translate3d(0, 8px, -140px);
  }
}

@keyframes turn {
  from {
    transform: rotate(-90deg);
  }
  to {
    transform: rotate(270deg);
  }
}

@keyframes hover {
  from {
    transform: translate(-1px, 1px);
  }
  to {
    transform: translate(2px, -2px);
  }
}

/* A short pull back, then away to the upper right and into depth. */
@keyframes fly {
  0% {
    opacity: 1;
    transform: none;
  }
  20% {
    opacity: 1;
    transform: translate(-6px, 5px);
  }
  100% {
    opacity: 0;
    transform: translate(120px, -70px) scale(0.25);
  }
}

@keyframes draw {
  from {
    stroke-dashoffset: 1;
  }
  to {
    stroke-dashoffset: 0;
  }
}

@keyframes burst {
  from {
    opacity: 0.8;
    transform: scale(0.9);
  }
  to {
    opacity: 0;
    transform: scale(1.7);
  }
}

@keyframes dot {
  0%,
  60%,
  100% {
    opacity: 0.4;
    transform: none;
  }
  30% {
    opacity: 1;
    transform: translateY(-4px);
  }
}

/* Reduced motion: everything is in its final place at once, and nothing flies or turns. */
@media (prefers-reduced-motion: reduce) {
  .thread * {
    animation: none !important;
  }

  [data-status='sent'] .plane,
  .burst {
    display: none;
  }

  [data-status='sent'] .check {
    stroke-dashoffset: 0;
  }
}
</style>
