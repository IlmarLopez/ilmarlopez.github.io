/**
 * M-22: the closing question of Contact, or the sentence to complete when it can be sent, rises into place the first time it is seen. Plain DOM code: ContactSection
 * never hydrates. It only hides what nobody is looking at, so a question already on screen is left alone.
 *
 * It waits for the page to stop. People mostly arrive by a glide (the nav, `/#contact`) or by scrolling to the end,
 * and a rise that plays while the whole page is moving cannot be seen.
 */

/** Share of the question that has to show. */
const SEEN = 0.5
/** A page that has not scrolled for this long has stopped. */
const STILL_MS = 150

/** Of what could show at once: a sentence in large text can be taller than the window. */
function showing(element: HTMLElement): number {
  const box = element.getBoundingClientRect()
  return (Math.min(box.bottom, innerHeight) - Math.max(box.top, 0)) / Math.min(box.height, innerHeight)
}

/** Starts watching one question, and returns what stops it. */
function watch(question: HTMLElement): () => void {
  let timer = 0
  const stop = () => {
    watcher.disconnect()
    removeEventListener('scroll', settle)
    question.removeEventListener('focusin', now)
    clearTimeout(timer)
  }
  // Someone who tabs into the sentence must not be typing in a blank that is still under its line.
  const now = () => {
    if (question.dataset.rise !== 'waiting') return
    question.dataset.rise = 'play'
    stop()
  }
  const play = () => {
    // It may have been scrolled away again while the page was coming to rest: then it goes on waiting.
    if (showing(question) < SEEN - 0.01) return
    question.dataset.rise = 'play'
    stop()
  }
  const settle = () => {
    clearTimeout(timer)
    timer = window.setTimeout(play, STILL_MS)
  }
  const watcher = new IntersectionObserver(
    ([entry]) => {
      if (!entry) return
      if (!entry.isIntersecting) question.dataset.rise = 'waiting'
      else if (showing(question) >= SEEN - 0.01) {
        if (question.dataset.rise !== 'waiting') return stop()
        addEventListener('scroll', settle, { passive: true })
        settle()
      }
    },
    // Several steps: how much of a tall one has to show is less than half of it.
    { threshold: Array.from({ length: 11 }, (_, i) => (i * SEEN) / 10) },
  )
  watcher.observe(question)
  question.addEventListener('focusin', now)
  return stop
}

export default defineNuxtPlugin((nuxtApp) => {
  let stop: (() => void) | undefined
  let mountedOn: HTMLElement | null = null
  const rising = useRuntimeConfig().public.web3formsKey.trim() ? '#contact .sentence' : '#contact .big'

  function sync() {
    const question = document.querySelector<HTMLElement>(rising)
    if (question === mountedOn) return
    stop?.()
    stop = undefined
    mountedOn = question
    if (question) stop = watch(question)
  }

  onNuxtReady(sync)
  nuxtApp.hook('page:finish', sync)
})
