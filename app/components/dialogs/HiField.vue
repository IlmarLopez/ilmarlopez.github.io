<script setup lang="ts">
// One exchange of the "Say hi" dialog: the question (the label), the answer (the control), and a line under it that
// is always there (so showing an error does not move what is below) and that the error fills. The control's own attributes
// (autocomplete, type, rows, readonly...) arrive as attributes and go to it.
defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ required: true })

defineProps<{ id: string; help: string; invalid: boolean; done?: boolean; multiline?: boolean }>()
defineEmits<{ blur: [] }>()
</script>

<template>
  <div class="field" :data-invalid="invalid || undefined">
    <label :for="id"><slot name="label" /></label>
    <slot name="before" />
    <div class="answer">
      <svg v-if="done" class="tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
      <textarea
        v-if="multiline"
        :id="id"
        v-model="model"
        v-bind="$attrs"
        required
        aria-required="true"
        :aria-invalid="invalid ? 'true' : undefined"
        :aria-describedby="`${id}-help`"
        @blur="$emit('blur')"
      />
      <input
        v-else
        :id="id"
        v-model="model"
        v-bind="$attrs"
        required
        aria-required="true"
        :aria-invalid="invalid ? 'true' : undefined"
        :aria-describedby="`${id}-help`"
        @blur="$emit('blur')"
      />
    </div>
    <p :id="`${id}-help`" class="help">{{ help }}</p>
  </div>
</template>

<style scoped>
.field {
  display: grid;
  gap: var(--space-xs);
}

label,
input,
textarea {
  border-radius: var(--radius-bubble);
}

label {
  justify-self: start;
  max-width: 88%;
  padding: var(--space-xs) var(--space-md);
  background: var(--color-paper-3);
  border-bottom-left-radius: var(--radius-card);
  color: var(--color-ink);
}

/* Only a problem is said here. A line tall, empty or not: the layout is the same whether or not the field has a problem. */
.help {
  min-height: 1lh;
  margin: calc(-1 * var(--space-2xs)) 0 0;
  text-align: right;
  font-size: var(--text-sm);
  color: var(--color-muted);
}

.field[data-invalid] .help {
  color: var(--hi-error);
}

.answer {
  display: grid;
  justify-items: end;
}

.answer > * {
  grid-area: 1 / 1;
}

/* In the room the answer leaves on its left. */
.tick {
  justify-self: start;
  align-self: center;
  width: min(1.5rem, 8%);
  aspect-ratio: 1;
  padding: 3%;
  box-sizing: content-box;
  fill: none;
  stroke: var(--color-accent);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  animation: tick var(--dur-short) var(--ease-out) both;
}

@keyframes tick {
  from {
    opacity: 0;
    transform: scale(0.4);
  }
}

input,
textarea {
  width: 86%;
  box-sizing: border-box;
  min-height: 48px;
  padding: 0 var(--space-md);
  /* Plain until written: an accent edge on an empty field reads as a problem. */
  border: var(--rule-hair) solid color-mix(in oklab, var(--color-muted) 70%, var(--color-paper-2));
  border-bottom-right-radius: var(--radius-card);
  background: var(--color-paper-2);
  color: var(--color-ink);
  font: inherit;
  font-size: var(--text-md);
  /* The focus ring is drawn inside the border, so a field at the edge of the sheet is not clipped. */
  outline: 2px solid transparent;
  outline-offset: -3px;
  transition:
    background-color var(--dur-micro) var(--ease-out),
    border-color var(--dur-micro) var(--ease-out);
}

/* As tall as what is written, where the browser can; it scrolls after a few lines. */
textarea {
  field-sizing: content;
  min-height: 4.5rem;
  max-height: 10rem;
  padding-block: var(--space-sm);
  line-height: 1.5;
  resize: none;
}

::placeholder {
  color: var(--color-muted);
}

/* An answer that is written takes the accent. */
input:not(:placeholder-shown),
textarea:not(:placeholder-shown) {
  background: color-mix(in oklab, var(--color-accent) 14%, var(--color-paper-2));
  border-color: var(--color-accent);
}

input:focus-visible,
textarea:focus-visible {
  outline-color: var(--color-ink);
  border-color: var(--color-ink);
}

/* More specific than the focus rule on purpose: a field with a problem keeps its red border while it has focus. */
.field input[aria-invalid='true'],
.field textarea[aria-invalid='true'] {
  border-color: var(--hi-error);
}
</style>
