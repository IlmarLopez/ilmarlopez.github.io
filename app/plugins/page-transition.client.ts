/**
 * M-14: names the change between routes while it happens, so its styles (base.css) do not also apply to a change
 * of theme or colors, which is a view transition too. Nuxt skips the transition with reduced motion.
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('page:view-transition:start', (transition) => {
    const root = document.documentElement
    root.classList.add('page-change')
    void transition.finished.finally(() => root.classList.remove('page-change'))
  })
})
