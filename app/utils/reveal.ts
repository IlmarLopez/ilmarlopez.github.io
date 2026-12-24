/**
 * M-07: a new theme or set of colors opens in a circle from the control that asked for it (base.css draws it).
 * The change is instant with the keyboard (a click made without a pointer has `detail` 0), with reduced motion
 * and where the browser has no View Transitions.
 */
let latest: ViewTransition | null = null

export function repaint(apply: () => void, event: MouseEvent) {
  const control = event.currentTarget
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || !event.detail || still || !(control instanceof Element)) {
    apply()
    return
  }

  const root = document.documentElement
  const box = control.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  root.style.setProperty('--reveal-x', `${x}px`)
  root.style.setProperty('--reveal-y', `${y}px`)
  // As far as the farthest corner, so the circle takes the whole duration to cover the window.
  root.style.setProperty('--reveal-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`)
  root.classList.add('color-change')

  const transition = document.startViewTransition(apply)
  latest = transition

  // Nothing in the page can be clicked while the circle is open: the click lands on <html>. It ends the circle
  // and is passed on to the link or button it was aimed at. A color control then changes the colors at once,
  // because a click made from here has no pointer.
  const pass = ({ target, clientX, clientY }: MouseEvent) => {
    if (target !== root) return
    transition.skipTransition()
    void transition.finished.then(() => document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('a[href], button')?.click())
  }
  root.addEventListener('click', pass)

  void transition.finished.finally(() => {
    root.removeEventListener('click', pass)
    // A second click skips the first transition, which must not take the class away from the second.
    if (latest === transition) root.classList.remove('color-change')
  })
}
