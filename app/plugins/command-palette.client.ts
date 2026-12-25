/** ⌘K or Ctrl+K opens the command palette, and closes it (RF-13). */
export default defineNuxtPlugin(() => {
  const palette = useCommandPalette()

  document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.repeat) return
    // "Say hi" is modal and has text fields, where Ctrl+K means something else on a Mac: leave the keys alone.
    if (document.querySelector('dialog[open]:not(.cmdk)')) return
    event.preventDefault()
    void palette.toggle()
  })
})
