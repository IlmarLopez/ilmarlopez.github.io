<script setup lang="ts">
import { COMMAND_GROUPS, matchCommands, type Command } from '~/data/commands'
import { profile } from '~/data/profile'

// The command palette (RF-13): a native modal <dialog> with a combobox over a listbox. Nothing in it is animated
// (M-13). The layout mounts it on the first request (composables/useCommandPalette.ts).

const palette = useCommandPalette()
const { toggle: toggleTheme } = useTheme()
const { select: selectPalette } = usePalette()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const input = useTemplateRef<HTMLInputElement>('input')
const list = useTemplateRef<HTMLElement>('list')
const proxy = useTemplateRef<HTMLAnchorElement>('proxy')

const query = ref('')
const active = ref(0)
/** What happened with "Copy email", the one command that leaves the palette open. */
const said = ref('')

const matches = computed(() => matchCommands(query.value))
const current = computed(() => matches.value[active.value])
const groups = computed(() =>
  COMMAND_GROUPS.map((name) => ({ name, items: matches.value.filter((command) => command.group === name) })).filter((group) => group.items.length),
)
const note = computed(() => said.value || (matches.value.length ? '' : `No commands match “${query.value}”.`))

watch(query, () => {
  active.value = 0
  said.value = ''
})

let opener: Element | null = null

function open() {
  const element = dialog.value
  if (!element) return
  if (element.open) {
    element.close()
    return
  }
  opener = palette.state.value.trigger ?? document.activeElement
  query.value = ''
  active.value = 0
  said.value = ''
  element.showModal()
  input.value?.focus()
  if (list.value) list.value.scrollTop = 0
}

onMounted(open)
watch(() => palette.state.value.toggles, open, { flush: 'post' })

// The browser gives the focus back to what had it as the dialog closes. If that was nothing, the opener gets it.
function onClose() {
  const focused = document.activeElement
  if (!focused || focused === document.body || dialog.value?.contains(focused)) {
    if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
  }
}

async function run(command: Command) {
  if (command.kind === 'copy-email') {
    try {
      await navigator.clipboard.writeText(profile.email)
      said.value = 'Email copied.'
    } catch {
      said.value = `Could not copy. The address is ${profile.email}.`
    }
    return
  }
  dialog.value?.close()
  // A click made here has no pointer, so theme and colors change at once, without the circle.
  if (command.kind === 'theme') toggleTheme(new MouseEvent('click'))
  else if (command.kind === 'palette') selectPalette(command.palette, new MouseEvent('click'))
  else follow(command)
}

function follow({ href, newTab, action }: Extract<Command, { kind: 'link' }>) {
  // The page's own link when it has one, so a command does what that link does: the glide and the mark of the
  // nav, the stop at the first role, the page transition.
  const own = document.querySelector<HTMLAnchorElement>(`.site-nav nav a[href="${href}"], footer a[href="${href}"]`)
  if (own) {
    own.click()
    return
  }
  const link = proxy.value
  if (!link) return
  link.setAttribute('href', href)
  for (const [name, value] of [['target', newTab ? '_blank' : null], ['rel', newTab ? 'noopener' : null], ['data-action', action ?? null]] as const) {
    if (value) link.setAttribute(name, value)
    else link.removeAttribute(name)
  }
  link.click()
}

function move(step: number) {
  const count = matches.value.length
  if (!count) return
  active.value = (active.value + step + count) % count
  void nextTick(() => list.value?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }))
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    move(event.key === 'ArrowDown' ? 1 : -1)
  } else if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault()
    if (current.value) void run(current.value)
  }
}

// Light dismiss, but not when a text selection started inside and ended on the backdrop.
let pressedOn: EventTarget | null = null
const onPointerdown = (event: PointerEvent) => {
  pressedOn = event.target
}
const onClick = (event: MouseEvent) => {
  if (event.target === dialog.value && pressedOn === dialog.value) dialog.value?.close()
}
</script>

<template>
  <dialog ref="dialog" class="cmdk" aria-label="Command palette" @close="onClose" @pointerdown="onPointerdown" @click="onClick">
    <div class="panel">
      <div class="search">
        <input
          ref="input"
          v-model="query"
          type="text"
          role="combobox"
          aria-label="Search commands"
          aria-controls="cmdk-list"
          aria-autocomplete="list"
          :aria-expanded="matches.length > 0"
          :aria-activedescendant="current ? `cmdk-${current.id}` : undefined"
          placeholder="Type a command"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          @keydown="onKeydown"
        />
        <button type="button" class="esc" @click="dialog?.close()"><span class="visually-hidden">Close </span>Esc</button>
      </div>

      <div v-show="matches.length" id="cmdk-list" ref="list" class="list" role="listbox" aria-label="Commands">
        <div v-for="group in groups" :key="group.name" role="group" :aria-labelledby="`cmdk-g-${group.name}`">
          <div :id="`cmdk-g-${group.name}`" class="group" role="presentation">{{ group.name }}</div>
          <div
            v-for="command in group.items"
            :id="`cmdk-${command.id}`"
            :key="command.id"
            class="option"
            role="option"
            :aria-selected="command === current"
            @pointermove="active = matches.indexOf(command)"
            @click="run(command)"
          >
            {{ command.label }}
            <small v-if="command === current" aria-hidden="true">Enter</small>
          </div>
        </div>
      </div>

      <p class="note" role="status">{{ note }}</p>

      <p class="keys" aria-hidden="true">
        <span><kbd>↑</kbd> <kbd>↓</kbd> move</span>
        <span><kbd>Enter</kbd> run</span>
      </p>

      <!-- Commands whose link is not on the page are followed through this one. -->
      <a ref="proxy" hidden tabindex="-1" aria-hidden="true"></a>
    </div>
  </dialog>
</template>

<style scoped>
.cmdk {
  width: min(35rem, calc(100% - 2 * var(--space-md)));
  max-height: min(72vh, 36rem);
  margin: 12vh auto auto;
  padding: 0;
  overflow: hidden;
  border: var(--rule-hair) solid var(--color-rule);
  border-radius: var(--radius-card);
  background: var(--color-paper);
  color: var(--color-ink);
}

.cmdk[open] {
  display: flex;
  flex-direction: column;
}

.cmdk::backdrop {
  background: color-mix(in oklab, var(--color-field) 60%, transparent);
}

.panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.search {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-xs) var(--space-md) var(--space-xs) var(--space-xs);
  border-bottom: var(--rule-hair) solid var(--color-rule);
}

input {
  flex: 1;
  min-width: 0;
  padding: var(--space-sm);
  border: 0;
  border-radius: var(--radius-card);
  background: transparent;
  color: var(--color-ink);
  font-family: var(--font-display);
  font-size: var(--text-lg);
}

input::placeholder {
  color: var(--color-muted);
}

input:focus-visible {
  outline-offset: -2px;
}

kbd,
.esc {
  border: var(--rule-hair) solid var(--color-rule);
  border-radius: var(--radius-card);
  background: transparent;
  color: var(--color-ink-2);
  font-family: var(--font-body);
  font-size: var(--text-xs);
}

kbd {
  padding: 1px var(--space-2xs);
}

.esc {
  min-width: 2.5rem;
  min-height: 1.75rem;
  cursor: pointer;
}

.list {
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-block: var(--space-xs);
}

.group {
  padding: var(--space-sm) var(--space-lg) var(--space-2xs);
  color: var(--color-muted);
  font-size: var(--text-xs);
}

.option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-xs) var(--space-lg);
  border-left: 2px solid transparent;
  cursor: pointer;
}

.option[aria-selected='true'] {
  border-left-color: var(--color-accent);
  background: var(--color-paper-2);
  font-weight: 600;
}

.option small {
  color: var(--color-muted);
  font-size: var(--text-xs);
  font-weight: 400;
}

.note:not(:empty) {
  padding: var(--space-sm) var(--space-lg);
  overflow-wrap: anywhere;
}

.keys {
  display: flex;
  gap: var(--space-lg);
  max-width: none;
  padding: var(--space-xs) var(--space-lg);
  border-top: var(--rule-hair) solid var(--color-rule);
  color: var(--color-muted);
  font-size: var(--text-xs);
}

@media (forced-colors: active) {
  .option:not([aria-selected='true']) {
    border-left-color: Canvas;
  }

  .option[aria-selected='true'] {
    border-left-color: Highlight;
    outline: 2px solid Highlight;
    outline-offset: -2px;
  }
}
</style>
