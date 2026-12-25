/**
 * Brings the portrait of About to life (M-23). The section never hydrates, so this is plain DOM code. The drawing
 * code is only asked for when the section is near, and if anything fails the plain photograph stays.
 */
export default defineNuxtPlugin((nuxtApp) => {
  let mountedOn: HTMLElement | null = null
  let stop: (() => void) | undefined

  function watch(figure: HTMLElement) {
    let gone = false
    let teardown: (() => void) | undefined
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry?.isIntersecting) return
        near.disconnect()
        try {
          const { mountPortrait } = await import('~/utils/about/portrait')
          teardown = await mountPortrait(figure)
          if (gone) teardown()
        } catch (error) {
          console.warn('The code portrait could not be drawn; the photograph stays.', error)
        }
      },
      { rootMargin: '600px 0px' },
    )
    near.observe(figure)
    return () => {
      gone = true
      near.disconnect()
      teardown?.()
    }
  }

  function sync() {
    const figure = document.querySelector<HTMLElement>('[data-portrait]')
    if (figure === mountedOn) return
    stop?.()
    stop = undefined
    mountedOn = figure
    if (figure) stop = watch(figure)
  }

  onNuxtReady(sync)
  nuxtApp.hook('page:finish', sync)
})
