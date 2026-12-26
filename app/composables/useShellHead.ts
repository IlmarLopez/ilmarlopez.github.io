import { profile } from '~/data/profile'

/**
 * The head every screen needs: language, color scheme, favicon and the boot script that applies the saved theme
 * and the `flight` class. app.vue and error.vue both call it, because Nuxt renders one instead of the other.
 * The theme-color metas are kept in step with the saved theme by `useThemeHead`.
 */
export function useShellHead() {
  useThemeHead()
  useHead({
    htmlAttrs: { lang: 'en' },
    // Fallback so no page is ever untitled (WCAG 2.4.2, found by verify:a11y). Other routes set their own.
    title: `${profile.name}, ${profile.jobTitle}`,
    meta: [{ name: 'color-scheme', content: 'light dark' }],
    link: [
      { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    ],
    // Unhead sorts tags by a fixed weight (charset -20, viewport -15, importmap 25, stylesheet 60) and a numeric
    // tagPriority is an absolute weight, so 28 puts the script before the stylesheet: it runs before the first paint.
    script: [{ key: 'boot', innerHTML: buildBootScript(), tagPosition: 'head', tagPriority: 28 }],
  })
}
