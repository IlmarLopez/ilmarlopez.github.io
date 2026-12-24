/**
 * M-22: the closing question of Contact rises into place the first time it is seen. Plain DOM code: ContactSection
 * never hydrates. It only hides what nobody is looking at, so a question already on screen is left alone.
 */
export default defineNuxtPlugin((nuxtApp) => {
  let watcher: IntersectionObserver | null = null
  let mountedOn: HTMLElement | null = null

  function sync() {
    const question = document.querySelector<HTMLElement>('#contact .big')
    if (question === mountedOn) return
    watcher?.disconnect()
    watcher = null
    mountedOn = question
    if (!question) return
    watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (!entry.isIntersecting) question.dataset.rise = 'waiting'
        else if (entry.intersectionRatio >= 0.49) {
          if (question.dataset.rise === 'waiting') question.dataset.rise = 'play'
          watcher?.disconnect()
        }
      },
      { threshold: [0, 0.5] },
    )
    watcher.observe(question)
  }

  onNuxtReady(sync)
  nuxtApp.hook('page:finish', sync)
})
