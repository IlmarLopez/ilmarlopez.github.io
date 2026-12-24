import { PALETTE_STORAGE_KEY, isPalette, type PaletteName } from '~/utils/palette'

/** The accent colors in force, and how to choose others. The boot script applies the saved ones before the first paint. */
export function usePalette() {
  const selected = useState<PaletteName>('palette', () => 'coral')

  // Until mounted the state equals the server's. The dot's ring does not wait: CSS reads it from <html>.
  onMounted(() => {
    const attribute = document.documentElement.getAttribute('data-palette')
    selected.value = isPalette(attribute) ? attribute : 'coral'
  })

  function apply(next: PaletteName) {
    selected.value = next
    if (next === 'coral') document.documentElement.removeAttribute('data-palette')
    else document.documentElement.setAttribute('data-palette', next)
    try {
      localStorage.setItem(PALETTE_STORAGE_KEY, next)
    } catch {
      // Storage can be blocked (private mode). The colors still change for this visit.
    }
  }

  function select(next: PaletteName, event: MouseEvent) {
    if (next !== selected.value) repaint(() => apply(next), event)
  }

  return { selected, select }
}
