/** Where the pointer is, in px, and how present it is: 0 when it is away, 1 when it is over the hero. */
export interface Point {
  x: number
  y: number
  on: number
}

/** Time constant of the easing, in ms. The same as covering 12% of the way per frame at 60 fps, at any frame rate. */
const EASE_MS = 130
const CLOSE_PX = 0.1
const CLOSE_ON = 0.002

/**
 * Follows a point with a soft delay. It asks for frames only while there is distance left to cover, so a pointer
 * that stops costs nothing.
 */
export function easeLoop(render: (now: Point) => void) {
  const now: Point = { x: 0, y: 0, on: 0 }
  let goal: Point = { ...now }
  let frame = 0
  let previous = 0

  const step = (time: number) => {
    const dt = previous ? Math.min(50, time - previous) : 16
    previous = time
    const share = 1 - Math.exp(-dt / EASE_MS)
    now.x += (goal.x - now.x) * share
    now.y += (goal.y - now.y) * share
    now.on += (goal.on - now.on) * share
    if (Math.abs(goal.x - now.x) < CLOSE_PX && Math.abs(goal.y - now.y) < CLOSE_PX && Math.abs(goal.on - now.on) < CLOSE_ON) {
      Object.assign(now, goal)
      frame = previous = 0
    } else {
      frame = requestAnimationFrame(step)
    }
    render(now)
  }

  return {
    now: now as Readonly<Point>,
    aim(next: Point) {
      // Coming back: start where the pointer is, instead of sweeping across from where it left.
      if (now.on < CLOSE_ON) Object.assign(now, { x: next.x, y: next.y })
      goal = next
      if (!frame) frame = requestAnimationFrame(step)
    },
    stop() {
      cancelAnimationFrame(frame)
      frame = previous = 0
    },
  }
}

/**
 * Feeds a loop with the pointer, in px from the top left of `box`, and turns it off when the pointer leaves the
 * window or `box` is out of view. Returns a function that stops listening.
 */
export function followPointer(box: HTMLElement, loop: ReturnType<typeof easeLoop>): () => void {
  let inView = true
  let last: Point = { x: 0, y: 0, on: 0 }

  const onMove = (event: PointerEvent) => {
    if (!inView || event.pointerType === 'touch') return
    const { left, top } = box.getBoundingClientRect()
    last = { x: event.clientX - left, y: event.clientY - top, on: 1 }
    loop.aim(last)
  }
  const onLeave = () => {
    if (inView) loop.aim({ ...last, on: 0 })
  }
  const watcher = new IntersectionObserver(([entry]) => {
    inView = entry?.isIntersecting ?? false
    if (!inView) loop.stop()
  })

  watcher.observe(box)
  addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  return () => {
    watcher.disconnect()
    loop.stop()
    removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', onLeave)
  }
}
