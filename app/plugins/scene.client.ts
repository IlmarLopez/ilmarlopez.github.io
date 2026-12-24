import { canRunScene, canTilt } from '~/utils/capability'

/**
 * The hero's pointer layer: the corridor of lines and the lean of the first card. It is an extra on top of the
 * flight, so it waits until the browser is idle and its code is never part of the first load. Whoever cannot run
 * it does not download it, and sees the CSS gradient of JourneyFlight, which is also what stays if this fails.
 */
export default defineNuxtPlugin((nuxtApp) => {
  let mountedOn: Element | null = null
  let teardown: (() => void) | null = null

  async function mount(journey: HTMLElement) {
    const [tilt, lines] = await Promise.all([
      import('~/utils/scene/tilt'),
      canRunScene() ? import('~/utils/scene/depth-lines') : null,
    ])
    // The visitor may have left the page, or the camera may have come off, while the code was on its way.
    if (journey !== mountedOn || !document.documentElement.classList.contains('flight-ready')) return
    const undo = [tilt.mountTilt(journey), lines?.mountDepthLines(journey)]
    teardown = () => undo.forEach((stop) => stop?.())
  }

  function sync() {
    const journey = document.getElementById('journey')
    if (journey === mountedOn) return
    teardown?.()
    teardown = null
    mountedOn = journey
    if (!journey || !canTilt()) return
    requestIdleCallback(() => {
      // Nothing to report: the page is complete without this layer.
      mount(journey).catch(() => {})
    })
  }

  onNuxtReady(sync)
  nuxtApp.hook('page:finish', sync)
})
