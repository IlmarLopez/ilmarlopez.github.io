<script setup lang="ts">
import { profile } from '~/data/profile'

// What takes the form's place once it is sent (M-12): the same conversation, one turn further. The visitor's message
// stays as their bubble with its state under it, and the answer only says it arrived when Web3Forms has said so.
defineProps<{ status: 'sending' | 'sent' | 'failed'; name: string; email: string; message: string }>()
defineEmits<{ close: []; another: []; retry: []; edit: [] }>()

const WORDS = { sending: 'Sending…', sent: 'Sent', failed: 'Not delivered' }
</script>

<template>
  <div class="thread" role="group" aria-label="Your message" tabindex="-1" :data-status="status">
    <div class="talk">
      <p class="bubble ask">What do you want to build?</p>

      <div class="mine">
        <p class="said">{{ message }}</p>
        <p class="word" role="status">
          <span class="icon" aria-hidden="true">
            <svg v-if="status !== 'failed'" class="plane" viewBox="0 0 24 24"><path d="M21 3L3 10.5l7.5 3L13.5 21zM10.5 13.5L21 3" /></svg>
            <svg v-if="status === 'sent'" class="check" viewBox="0 0 24 24"><path d="M4.5 12.5l5 5 10-11" pathLength="1" /></svg>
            <svg v-if="status === 'failed'" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18zM12 7.5v5.5M12 16.5v.1" /></svg>
          </span>
          <span :key="status" class="text">{{ WORDS[status] }}</span>
        </p>
      </div>

      <div class="reply" aria-live="polite">
        <!-- Holds the answer's room from the start, so nothing moves when it arrives. -->
        <p v-if="status !== 'failed'" class="bubble room" aria-hidden="true">
          Thanks, <strong>{{ name }}</strong>. Got it, I’ll write back to <strong>{{ email }}</strong>.
        </p>
        <p v-if="status === 'sent'" class="bubble answer">
          Thanks, <strong>{{ name }}</strong>. Got it, I’ll write back to <strong>{{ email }}</strong>.
        </p>
        <p v-else-if="status === 'failed'" class="bubble answer problem" role="alert">
          That did not go through. Your message is still here. Try again, or write to
          <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>.
        </p>
        <span v-if="status === 'sent'" class="bubble dots" aria-hidden="true"><i></i><i></i><i></i></span>
      </div>
    </div>

    <div v-if="status === 'sent'" class="actions">
      <BaseButton class="action" @click="$emit('close')">Close</BaseButton>
      <BaseButton class="action another" variant="quiet" @click="$emit('another')">Write another</BaseButton>
    </div>
    <div v-else-if="status === 'failed'" class="actions">
      <BaseButton class="action retry" variant="accent" @click="$emit('retry')">Try again</BaseButton>
      <BaseButton class="action edit" variant="quiet" @click="$emit('edit')">Edit</BaseButton>
    </div>
    <!-- The room of the two buttons while it sends. -->
    <div v-else class="actions room" aria-hidden="true">
      <span class="action"></span>
      <span class="action"></span>
    </div>
  </div>
</template>

<style scoped>
/* The same rules as the form: one under the title, one above the buttons. */
.thread {
  margin-top: var(--space-md);
  border-top: var(--rule-hair) solid var(--color-rule);
}

.thread:focus {
  outline: 0;
}

.thread p {
  margin: 0;
}

/* The same two sides as the form: the questions and answers on the left, the visitor on the right. */
.talk {
  display: grid;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  overflow: clip;
}

.bubble,
.said {
  max-width: 88%;
  padding: var(--space-xs) var(--space-md);
  border-radius: var(--radius-bubble);
  overflow-wrap: anywhere;
}

.bubble {
  justify-self: start;
  border-bottom-left-radius: var(--radius-card);
  background: var(--color-paper-3);
}

.bubble strong {
  font-weight: 600;
}

.mine,
.reply {
  display: grid;
  min-width: 0;
}

.mine {
  justify-items: end;
  gap: var(--space-2xs);
}

.said {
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

/* The state of the message, small under it, as a chat says it. */
.word {
  display: flex;
  align-items: center;
  gap: var(--space-2xs);
  font-size: var(--text-sm);
  color: var(--color-muted);
}

.icon {
  display: grid;
  width: 1rem;
  height: 1rem;
}

.icon svg {
  grid-area: 1 / 1;
  width: 100%;
  height: 100%;
  overflow: visible;
  fill: none;
  stroke: var(--color-accent);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

[data-status='failed'] .word {
  color: var(--hi-error);
}

[data-status='failed'] .icon svg {
  stroke: var(--hi-error);
}

/* The answer, the dots before it and the room it will take share one place. */
.reply {
  align-items: start;
}

.reply > * {
  grid-area: 1 / 1;
}

.room {
  visibility: hidden;
}

.problem {
  border: var(--rule-hair) solid var(--hi-error);
}

.problem a {
  color: var(--color-ink);
  text-underline-offset: 3px;
}

/* Sent, one beat after another: the plane leaves, the check is drawn and says "Sent", the dots type, the answer
   arrives, and last the buttons. Each --at is the moment its beat starts. */
.thread {
  --at-check: 350ms;
  --at-dots: 900ms;
  --at-answer: 1500ms;
  --at-actions: 1950ms;
}

.dots {
  display: inline-flex;
  gap: var(--space-2xs);
  padding-block: var(--space-md);
  animation: typing calc(var(--at-answer) - var(--at-dots)) linear var(--at-dots) both;
}

.dots i {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: var(--color-muted);
  animation: dot 600ms var(--ease-in-out) var(--at-dots) 1;
}

.dots i:nth-child(2) {
  animation-delay: calc(var(--at-dots) + 120ms);
}

.dots i:nth-child(3) {
  animation-delay: calc(var(--at-dots) + 240ms);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
  padding: var(--space-md) var(--space-lg) var(--space-lg);
  border-top: var(--rule-hair) solid var(--color-rule);
}

.action {
  flex: 1 1 10rem;
  min-height: 52px;
  padding-inline: var(--space-md);
}

/* While it sends: the question and the message, then what is happening to it. */
.ask,
.said,
.word {
  animation: arrive var(--dur-long) var(--ease-out) both;
}

.said {
  animation-delay: 100ms;
}

.word {
  animation-delay: 400ms;
}

[data-status='sending'] .plane {
  animation: hover 900ms var(--ease-in-out) infinite alternate;
}

[data-status='sent'] .plane {
  animation: fly 400ms var(--ease-out) both;
}

.check path {
  stroke-dasharray: 1;
}

[data-status='sent'] .check path {
  animation: draw 300ms var(--ease-out) var(--at-check) both;
}

[data-status='sent'] .text {
  animation: appear 300ms var(--ease-out) var(--at-check) both;
}

[data-status='sent'] .answer {
  animation: arrive var(--dur-long) var(--ease-out) var(--at-answer) both;
}

/* Out of reach until they are there. */
[data-status='sent'] .actions {
  animation: appear var(--dur-long) var(--ease-out) var(--at-actions) both;
}

/* Not delivered: the state, then why, then what can be done. */
[data-status='failed'] .answer {
  animation: arrive var(--dur-long) var(--ease-out) 300ms both;
}

[data-status='failed'] .actions {
  animation: appear var(--dur-long) var(--ease-out) 700ms both;
}

@media (max-width: 40rem) {
  .talk {
    padding-inline: var(--space-md);
  }

  .actions {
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

@keyframes appear {
  from {
    opacity: 0;
    visibility: hidden;
    transform: translateY(6px);
  }
}

@keyframes typing {
  0% {
    opacity: 0;
  }
  20%,
  90% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

@keyframes hover {
  from {
    transform: translate(-1px, 1px);
  }
  to {
    transform: translate(1px, -1px);
  }
}

/* Away to the upper right and into depth. */
@keyframes fly {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: translate(14px, -22px) scale(0.4);
  }
}

@keyframes draw {
  from {
    stroke-dashoffset: 1;
    opacity: 0;
  }
  1% {
    opacity: 1;
  }
  to {
    stroke-dashoffset: 0;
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

/* Reduced motion: everything is in its final place at once, and nothing flies or types. */
@media (prefers-reduced-motion: reduce) {
  .thread * {
    animation: none !important;
  }

  [data-status='sent'] .plane,
  .dots {
    display: none;
  }
}
</style>
