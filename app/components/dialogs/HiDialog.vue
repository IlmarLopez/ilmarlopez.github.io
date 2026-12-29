<script setup lang="ts">
import { profile } from '~/data/profile'
import { deliverMessage } from '~/utils/hi/deliver'
import { whatsappHref } from '~/utils/hi/whatsapp'
import { HI_FIELDS, problemMessage, problemOf, type HiField } from '~/utils/hi/validate'

// The "Say hi" dialog (RF-10, M-12). A native <dialog>: showModal() makes the page behind it inert and Esc closes it.
// It is mounted by the layout on the first request and never before, so none of this is in the first load.

type Status = 'idle' | 'sending' | 'sent' | 'failed'

// The form takes this long to leave; and a send that answers at once still shows the message going out before it
// says Sent, one thing after the other.
const LEAVE = 320
const LEAST = 1400

const hi = useHiDialog()
const accessKey = useRuntimeConfig().public.web3formsKey.trim()
// Without a key (local development, or a deploy that forgot the variable) nothing could be sent: the button is off
// and the address is offered instead.
const canSend = accessKey.length > 0
const mailto = `mailto:${profile.email}`

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const stage = useTemplateRef<HTMLElement>('stage')
const honeypot = useTemplateRef<HTMLInputElement>('honeypot')

const values = reactive<Record<HiField, string>>({ name: '', email: '', message: '' })
// A field is checked once it has been left with something in it, and on every keystroke after that. Until then
// it is not marked, so the form does not shout at someone who has not typed yet.
const touched = reactive<Record<HiField, boolean>>({ name: false, email: false, message: false })
const status = ref<Status>('idle')
// The form has left and the conversation (HiThread) is in its place.
const threaded = ref(false)
const sent = reactive({ name: '', email: '', message: '' })

const problemFor = (field: HiField) => (touched[field] ? problemOf(field, values[field]) : null)
const helpFor = (field: HiField) => {
  const problem = problemFor(field)
  return problem ? problemMessage(field, problem) : ''
}

// A link, so it opens with no pop-up to block. It needs no address and no key.
const chat = computed(() => whatsappHref(values.name.trim(), values.message.trim()))

// Answers to pick in one tap. They never write over words of the visitor's own.
const PICKS = [
  { label: 'An API', says: 'I want to build an API.' },
  { label: 'A job offer', says: 'I have a job offer for you.' },
  { label: 'Just saying hi', says: 'Just saying hi!' },
]
const own = computed(() => values.message !== '' && !PICKS.some((pick) => pick.says === values.message))

function leave(field: HiField) {
  if (values[field] || touched[field]) touched[field] = true
}

const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function focusField(field: HiField) {
  dialog.value?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus()
}

/** The card changes size between the form and the conversation: it settles into the new one. */
function settle() {
  if (!prefersReducedMotion()) dialog.value?.animate([{ transform: 'scale(0.97)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' })
}

const focusThread = () => dialog.value?.querySelector<HTMLElement>('.thread')?.focus({ preventScroll: true })

function backToForm() {
  threaded.value = false
  status.value = 'idle'
  settle()
}

/** A tick by an answer that is finished: left (or picked) and with nothing wrong. */
const done = (field: HiField) =>
  (touched[field] || (field === 'message' && values.message !== '' && !own.value)) && problemOf(field, values[field]) === null

function restore() {
  for (const field of HI_FIELDS) {
    values[field] = ''
    touched[field] = false
  }
  if (honeypot.value) honeypot.value.checked = false
  threaded.value = false
  status.value = 'idle'
}

function open() {
  const element = dialog.value
  if (!element || element.open) return
  // A dialog that was left on its confirmation starts again as a blank form.
  if (status.value === 'sent') restore()
  element.showModal()
  fit()
  // With a mouse the first field is ready to type in. On a phone it would raise the keyboard before they have read anything.
  if (matchMedia('(pointer: fine)').matches) focusField('name')
}

onMounted(open)
watch(() => hi.state.value.opens, open, { flush: 'post' })

let request: AbortController | null = null

async function send() {
  if ((status.value !== 'idle' && status.value !== 'failed') || !canSend) return
  for (const field of HI_FIELDS) touched[field] = true
  const firstProblem = HI_FIELDS.find((field) => problemOf(field, values[field]) !== null)
  if (firstProblem) {
    focusField(firstProblem)
    return
  }
  for (const field of HI_FIELDS) sent[field] = values[field].trim()
  status.value = 'sending'
  const attempt = (request = new AbortController())
  const least = wait(prefersReducedMotion() ? 0 : LEAST)
  const delivery = deliverMessage(values, { accessKey, botcheck: honeypot.value?.checked ?? false, signal: attempt.signal }).then(
    () => true,
    () => false,
  )

  if (!threaded.value) {
    await wait(prefersReducedMotion() ? 0 : LEAVE)
    // Closing the dialog aborts the attempt: nothing of it may happen afterwards.
    if (attempt.signal.aborted) return
    threaded.value = true
    settle()
  }
  await nextTick()
  focusThread()

  const delivered = await delivery
  if (delivered) await least
  if (attempt.signal.aborted) return
  status.value = delivered ? 'sent' : 'failed'
  // The button that had the focus may be gone with the state it belonged to.
  await nextTick()
  focusThread()
}

function edit() {
  backToForm()
  void nextTick(() => focusField('message'))
}

/** A new message from the same person: the name and the address are kept. */
function another() {
  values.message = ''
  touched.message = false
  edit()
}

function onClose() {
  request?.abort()
  // Closed while sending: the request is dropped and the form is back, with everything in it.
  if (status.value === 'sending') {
    threaded.value = false
    status.value = 'idle'
  }
  // The browser already gave the focus back to whatever had it when the dialog opened, as the dialog closed. That
  // is not always something: Safari does not focus a button that was clicked, so the opener gets it here. This
  // event comes a task after the close, so it never takes the focus from somewhere it has since gone.
  const active = document.activeElement
  if (!active || active === document.body || dialog.value?.contains(active)) hi.state.value.trigger?.focus({ preventScroll: true })
}

// Light dismiss, but not when a text selection started inside the card and ended on the backdrop.
let pressedOn: EventTarget | null = null
const onPointerdown = (event: PointerEvent) => {
  pressedOn = event.target
}
function onClick(event: MouseEvent) {
  if (event.target === dialog.value && pressedOn === dialog.value) dialog.value?.close()
}

// The browser leaves the dialog when Tab runs past its last control (to the address bar, or to nothing). Wrap
// instead, so the focus is trapped for good.
const FOCUSABLE = 'a[href], button, input, textarea, select, [tabindex]'
function focusables(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) => element.tabIndex >= 0 && !element.matches(':disabled') && !element.closest('[inert], [hidden]') && element.getClientRects().length > 0,
  )
}
function onKeydown(event: KeyboardEvent) {
  const root = dialog.value
  if (event.key !== 'Tab' || !root) return
  const controls = focusables(root)
  const first = controls.at(0)
  const last = controls.at(-1)
  if (!first || !last) return
  const active = document.activeElement
  if (event.shiftKey && (active === first || active === root)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}

// On a phone the dialog is a sheet that rides above the on-screen keyboard. visualViewport is what is left of the
// window when the keyboard is up; --kb is the keyboard's height and --vvh what remains for the sheet.
function fit() {
  const element = dialog.value
  const viewport = window.visualViewport
  if (!element || !viewport || !element.open) return
  element.style.setProperty('--vvh', `${viewport.height}px`)
  element.style.setProperty('--kb', `${Math.max(0, innerHeight - viewport.height - viewport.offsetTop)}px`)
}
onMounted(() => {
  window.visualViewport?.addEventListener('resize', fit)
  window.visualViewport?.addEventListener('scroll', fit)
})
onBeforeUnmount(() => {
  window.visualViewport?.removeEventListener('resize', fit)
  window.visualViewport?.removeEventListener('scroll', fit)
  request?.abort()
})
</script>

<template>
  <dialog
    id="say-hi"
    ref="dialog"
    class="hi"
    :class="{ 'is-sent': status === 'sent' }"
    aria-labelledby="hi-h"
    :data-state="status"
    @close="onClose"
    @pointerdown="onPointerdown"
    @click="onClick"
    @keydown="onKeydown"
  >
    <div class="progress" aria-hidden="true"><i></i></div>
    <div class="body">
      <div class="head">
        <h2 id="hi-h">Say hi</h2>
        <button class="close" type="button" @click="dialog?.close()">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
          <span class="sr">Close</span>
        </button>
      </div>
      <div class="stage">
        <div class="intro" :hidden="threaded" data-fly style="--i: 0">
          <p v-if="canSend">By email or WhatsApp. WhatsApp doesn’t need your address.</p>
          <p v-else>
            This version of the site has no key to send with. Write to <a :href="mailto">{{ profile.email }}</a> instead.
          </p>
        </div>
        <!-- `inert` once sent: the form is receding and must not take focus or clicks. -->
        <form novalidate :hidden="threaded" :inert="status !== 'idle'" @submit.prevent="send">
          <!-- The honeypot: a checkbox no person can reach or see. A bot that fills every input ticks it, and Web3Forms drops the message. -->
          <input ref="honeypot" class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" />
          <!-- A conversation: each question is the label of the answer under it. -->
          <div data-fly style="--i: 1">
            <HiField
              id="hi-name"
              v-model="values.name"
              name="name"
              autocomplete="name"
              autocapitalize="words"
              placeholder="I’m…"
              :invalid="problemFor('name') !== null"
              :help="helpFor('name')"
              :done="done('name')"
              @blur="leave('name')"
            >
              <template #label>Hi! <span aria-hidden="true">👋</span> Who am I talking to?</template>
            </HiField>
          </div>
          <div data-fly style="--i: 2">
            <HiField
              id="hi-message"
              v-model="values.message"
              name="message"
              multiline
              rows="2"
              autocomplete="off"
              placeholder="Tell me about it…"
              :invalid="problemFor('message') !== null"
              :help="helpFor('message')"
              :done="done('message')"
              @blur="leave('message')"
            >
              <template #label>What do you want to build?</template>
              <template #before>
                <div class="picks" role="group" aria-label="Quick answers">
                  <button
                    v-for="pick in PICKS"
                    :key="pick.label"
                    type="button"
                    :aria-pressed="values.message === pick.says"
                    :disabled="own"
                    @click="values.message = pick.says"
                  >
                    {{ pick.label }}
                  </button>
                </div>
              </template>
            </HiField>
          </div>
          <div data-fly style="--i: 3">
            <HiField
              id="hi-email"
              v-model="values.email"
              name="email"
              type="email"
              autocomplete="email"
              inputmode="email"
              autocapitalize="off"
              placeholder="you@email.com"
              :spellcheck="false"
              :invalid="problemFor('email') !== null"
              :help="helpFor('email')"
              :done="done('email')"
              @blur="leave('email')"
            >
              <template #label>Where can I write you back?</template>
            </HiField>
          </div>
          <div class="actions" data-fly style="--i: 3">
            <BaseButton type="submit" variant="accent" class="action send" :disabled="!canSend">Send email →</BaseButton>
            <a class="wa" :href="chat" target="_blank" rel="noopener">Send on WhatsApp</a>
            <p class="alt">
              Or write to <a :href="mailto">{{ profile.email }}</a>
            </p>
          </div>
        </form>
        <HiThread
          v-if="threaded && status !== 'idle'"
          :status="status"
          v-bind="sent"
          @close="dialog?.close()"
          @another="another"
          @retry="send"
          @edit="edit"
        />
      </div>
    </div>
  </dialog>
</template>

<style scoped>
/* The dialog arrives from slightly behind. On Send, the form recedes into depth toward the hero's vanishing
   point and the conversation comes forward (M-12, HiThread). Only transform and opacity move. */
.hi {
  --hi-error: var(--color-error-text);
  position: fixed;
  inset: 0;
  box-sizing: border-box;
  width: min(30rem, calc(100% - var(--space-lg)));
  max-width: none;
  height: fit-content;
  max-height: min(92dvh, 46rem);
  margin: auto;
  padding: 0;
  overflow: auto;
  overscroll-behavior: contain;
  border: var(--rule-hair) solid var(--color-rule);
  border-radius: var(--radius-bubble);
  background: var(--color-paper-2);
  color: var(--color-ink);
}

/* Open and close. Entering is slower than leaving; sending successfully makes the exit a recede. */
.hi {
  opacity: 0;
  transform: perspective(1100px) translate3d(0, 0, -60px);
  transition:
    opacity var(--dur-micro) var(--ease-out),
    transform var(--dur-micro) var(--ease-out),
    overlay var(--dur-micro) allow-discrete,
    display var(--dur-micro) allow-discrete;
}

.hi[open] {
  opacity: 1;
  transform: none;
  transition-duration: var(--dur-short);
}

@starting-style {
  .hi[open] {
    opacity: 0;
    transform: perspective(1100px) translate3d(0, 0, -60px);
  }
}

.hi.is-sent:not([open]) {
  transform: perspective(1100px) translate3d(0, 0, -240px);
  transition-duration: var(--dur-short);
}

.hi::backdrop {
  background: color-mix(in oklab, var(--color-field) 70%, transparent);
  opacity: 0;
  transition:
    opacity var(--dur-micro) var(--ease-out),
    overlay var(--dur-micro) allow-discrete,
    display var(--dur-micro) allow-discrete;
}

.hi[open]::backdrop {
  opacity: 1;
  transition-duration: var(--dur-short);
}

@starting-style {
  .hi[open]::backdrop {
    opacity: 0;
  }
}

.hi.is-sent:not([open])::backdrop {
  transition-duration: var(--dur-short);
}

/* Progress: the same coral line as the depth ruler, along the top edge while the request is in flight. */
.progress {
  position: absolute;
  inset: 0 0 auto;
  height: 3px;
  overflow: hidden;
}

.progress i {
  display: block;
  height: 100%;
  background: var(--color-accent);
  transform-origin: 0 50%;
  transform: scaleX(0);
  transition: transform var(--dur-short) var(--ease-out);
}

.hi[data-state='sending'] .progress i {
  transform: scaleX(0.82);
  transition-duration: 1600ms;
}

.hi[data-state='sent'] .progress i {
  transform: scaleX(1);
}

/* Full, then gone: the check says the rest. */
.hi[data-state='sent'] .progress {
  opacity: 0;
  transition: opacity var(--dur-long) var(--ease-out) var(--dur-stack);
}

.body {
  perspective: 900px;
  perspective-origin: 76% 34%;
}

.stage {
  display: grid;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  padding: var(--space-lg) var(--space-lg) 0;
}

.head h2 {
  font-size: var(--text-2xl);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.035em;
  text-wrap: balance;
}

/* There is no Cancel button: this one and Esc close it. */
.close {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.5rem;
  height: 2.5rem;
  padding: 0;
  color: var(--color-ink);
  background: var(--color-paper-3);
  border: 0;
  border-radius: 50%;
  cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out);
}

.close svg {
  width: 0.875rem;
  height: 0.875rem;
  fill: none;
  stroke: currentcolor;
  stroke-width: 1.75;
  stroke-linecap: round;
}

.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (hover: hover) {
  .close:hover {
    background: var(--color-rule);
  }
}

.intro {
  padding: var(--space-2xs) var(--space-lg) var(--space-md);
  border-bottom: var(--rule-hair) solid var(--color-rule);
  font-size: var(--text-sm);
  color: var(--color-muted);
}

.intro p {
  margin: 0;
  max-width: 46ch;
}

.intro a,
.alt a {
  color: var(--color-ink);
}

form {
  display: grid;
  padding-top: var(--space-md);
  background: radial-gradient(90% 55% at 100% 100%, color-mix(in oklab, var(--color-accent) 14%, transparent), transparent);
}

form > div:not(.actions) {
  margin-inline: var(--space-lg);
}

.picks {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-xs);
}

.picks button {
  min-height: 2.25rem;
  padding: 0 var(--space-md);
  font: inherit;
  font-size: var(--text-sm);
  color: var(--color-ink);
  background: var(--color-paper-2);
  border: var(--rule-hair) solid var(--color-rule);
  border-radius: var(--radius-pill);
  cursor: pointer;
  transition:
    background-color var(--dur-micro) var(--ease-out),
    border-color var(--dur-micro) var(--ease-out),
    scale var(--dur-micro) var(--ease-out);
}

.picks button:active {
  scale: 0.97;
}

.picks button[aria-pressed='true'] {
  border-color: var(--color-accent);
  background: color-mix(in oklab, var(--color-accent) 18%, var(--color-paper-2));
}

.picks button:disabled {
  opacity: 0.45;
  cursor: default;
}

@media (hover: hover) {
  .picks button:enabled:hover {
    border-color: var(--color-accent);
  }
}

/* Out of sight and out of reach, but still in the page for a bot that reads the markup. */
.hp {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

/* Sticky: on a short screen the button stays in reach while the fields scroll under it. */
.actions {
  position: sticky;
  bottom: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-md) var(--space-lg) var(--space-lg);
  border-top: var(--rule-hair) solid var(--color-rule);
  background: var(--color-paper-2);
}

/* Every button in the dialog (Send, and Close on the confirmation) has the same size. */
.action {
  min-height: 52px;
  min-width: 9rem;
  padding-inline: var(--space-lg);
}

/* Side by side where both fit, so the sheet stays short; one under the other below that. */
.actions .send,
.actions .wa {
  flex: 1 1 10rem;
  min-width: 0;
  padding-inline: var(--space-sm);
}

.wa {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  padding-inline: var(--space-lg);
  border: var(--rule-hair) solid var(--color-accent);
  border-radius: var(--radius-pill);
  color: var(--color-ink);
  font-weight: 600;
  text-decoration: none;
  transition: background-color var(--dur-micro) var(--ease-out), scale var(--dur-micro) var(--ease-out);
}

.wa:active {
  scale: 0.97;
}

@media (hover: hover) {
  .wa:hover {
    background: var(--color-paper-3);
  }
}

.alt {
  flex: 1 0 100%;
  text-align: center;
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-muted);
}

/* Sending: each plane of the form leaves toward the back with a small stagger. */
[data-fly] {
  transition:
    opacity var(--dur-short) var(--ease-out),
    transform var(--dur-short) var(--ease-out);
  transition-delay: calc(var(--i, 0) * 40ms);
}

/* Hidden states hang from `.js`, as everywhere in the site: the dialog only exists with JS, but a rule that hides
   something should never be able to leave it hidden. */
.js .hi:not([data-state='idle']) [data-fly] {
  opacity: 0;
  transform: translate3d(0, -6px, -220px);
}

/* Reduced motion: the dialog fades and nothing travels. (The global rule already makes every duration instant.) */
@media (prefers-reduced-motion: reduce) {
  .hi,
  .hi.is-sent:not([open]),
  .js .hi:not([data-state='idle']) [data-fly] {
    transform: none;
  }
}

/* Phones: a sheet from the bottom edge that rides above the keyboard (--kb and --vvh come from visualViewport). */
@media (max-width: 40rem) {
  .hi {
    inset: auto 0 var(--kb, 0px);
    width: 100%;
    height: auto;
    max-height: calc(var(--vvh, 100dvh) - var(--space-lg));
    margin: 0;
    border-bottom: 0;
    border-radius: var(--radius-bubble) var(--radius-bubble) 0 0;
    opacity: 1;
    transform: translateY(100%);
    transition:
      transform var(--dur-short) var(--ease-out),
      overlay var(--dur-short) allow-discrete,
      display var(--dur-short) allow-discrete;
  }

  .hi[open] {
    transform: none;
  }

  @starting-style {
    .hi[open] {
      transform: translateY(100%);
    }
  }

  .hi.is-sent:not([open]) {
    transform: translateY(100%);
  }

  .head {
    padding-inline: var(--space-md);
  }

  .intro {
    padding-inline: var(--space-md);
  }

  form > div:not(.actions) {
    margin-inline: var(--space-md);
  }

  .actions {
    padding-inline: var(--space-md);
    padding-bottom: max(var(--space-lg), env(safe-area-inset-bottom));
  }
}
</style>
