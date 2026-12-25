/** Shared by the dynamic import and the layout's `<LazyCommandPalette>`, so both get one chunk. */
let loading: Promise<unknown> | null = null

/**
 * The command palette's request state. Its code is fetched the first time it is asked for, never at load
 * (RNF-03); the layout mounts it from then on, and each request opens or closes it.
 */
export function useCommandPalette() {
  const state = useState('command-palette', () => ({ requested: false, toggles: 0, trigger: null as HTMLElement | null }))

  /** `trigger` is the button that asked, so the focus can go back to it: Safari does not focus a clicked button. */
  async function toggle(trigger: HTMLElement | null = null) {
    loading ??= import('~/components/dialogs/CommandPalette.vue').catch((error: unknown) => {
      loading = null
      throw error
    })
    try {
      await loading
    } catch {
      // The code did not arrive (offline, a stale deploy). Everything it offers is also on the page.
      return
    }
    state.value = { requested: true, toggles: state.value.toggles + 1, trigger }
  }

  return { state, toggle }
}

/** The keys that open the palette, as the visitor's keyboard names them. The server's HTML says ⌘K until mounted. */
export function useCommandKeys() {
  const keys = ref('⌘K')
  onMounted(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) keys.value = 'Ctrl K'
  })
  return keys
}
