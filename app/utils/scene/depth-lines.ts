import { FLY_EVENT, STEP, flownOf } from '~/utils/journey/flight'
import { easeLoop, followPointer } from '~/utils/scene/ease'

interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

/** Above this the lines look the same and only cost more pixels. */
const MAX_DENSITY = 1.5
/** Depth between two frames of the corridor: two per role. */
const FRAME_GAP = STEP / 2
const FRAMES = 11
/** The corridor's rails: how many cross each horizontal and each vertical side. */
const RAILS_X = 10
const RAILS_Y = 6
/** The corridor is a little larger than the screen, so its nearest edges are never seen. */
const OVERSIZE = 1.12
/** Length of the pieces every line is cut into, in px. Short enough to bend smoothly. */
const PIECE = 20
const INK_ALPHA = 0.2
const CORAL_ALPHA = 0.85
/** Opacities are rounded to this many levels, so each level is one stroke instead of one per piece. */
const LEVELS = 12
/** Around the text: nothing within MARGIN px, and a fade over the next FEATHER px. */
const MARGIN = 16
const FEATHER = 96
/** The pointer pushes lines up to BEND px aside, most at BEND_REACH px from it, and tints them within TINT_REACH. */
const BEND = 18
const BEND_REACH = 110
const TINT_REACH = 130
/** The hero's text is gone at 0.36 of the first stretch of the flight; its clearing closes from there to 0.6. */
const TEXT_GONE = 0.36
const CLEARING_CLOSED = 0.6

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

/** The letters of an element, not its box, which can be much wider. */
function textBox(element: Element): DOMRect {
  const range = document.createRange()
  range.selectNodeContents(element)
  return range.getBoundingClientRect()
}

/**
 * Draws the space the roles fly through: a corridor of hairlines toward the flight's vanishing point, which moves
 * with the camera. Lines near the pointer bend and turn coral. They never cross the text. It draws when the camera,
 * the pointer, the size or the theme change, and never otherwise. Returns a function that removes it.
 */
export function mountDepthLines(journey: HTMLElement): () => void {
  const pin = journey.querySelector<HTMLElement>('.viewport')
  const scene = journey.querySelector<HTMLElement>('.scene')
  const glow = journey.querySelector<HTMLElement>('.glow')
  const hero = journey.querySelector<HTMLElement>('.plane--hero')
  const ruler = journey.querySelector<HTMLElement>('.depth')
  const canvas = document.createElement('canvas')
  const pen = canvas.getContext('2d')
  if (!pin || !scene || !glow || !hero || !ruler || !pen) return () => {}

  const heroText = [...hero.querySelectorAll('h1 .ln > span, h1 + p')]
  const heroActions = [...hero.querySelectorAll('.actions > *')]

  let width = 0
  let height = 0
  let vanishX = 0
  let vanishY = 0
  let perspective = 1100
  let ink = ''
  let coral = ''
  let flown = 0
  let heroBoxes: Box[] = []
  let rulerBox: Box = { left: 0, top: 0, right: 0, bottom: 0 }

  /** Where the text is now. It moves with the camera. */
  const locate = () => {
    flown = flownOf(journey)
    const { left, top } = pin.getBoundingClientRect()
    const local = (box: DOMRect): Box => ({ left: box.left - left, top: box.top - top, right: box.right - left, bottom: box.bottom - top })
    heroBoxes = flown < CLEARING_CLOSED ? [...heroText.map(textBox), ...heroActions.map((el) => el.getBoundingClientRect())].map(local) : []
    rulerBox = local(ruler.getBoundingClientRect())
  }

  const readTheme = () => {
    ink = getComputedStyle(scene).color
    coral = getComputedStyle(glow).color
  }

  const fit = () => {
    const style = getComputedStyle(pin)
    const [originX, originY] = style.perspectiveOrigin.split(' ').map(parseFloat)
    width = pin.offsetWidth
    height = pin.offsetHeight
    vanishX = originX || width * 0.76
    vanishY = originY || height * 0.34
    perspective = parseFloat(style.perspective) || 1100
    const density = Math.min(devicePixelRatio || 1, MAX_DENSITY)
    canvas.width = Math.round(width * density)
    canvas.height = Math.round(height * density)
    pen.setTransform(density, 0, 0, density, 0, 0)
    pen.lineWidth = 1
  }

  /** 0 on the text, 1 well away from it. */
  const clearOf = (box: Box, x: number, y: number) => {
    const dx = Math.max(box.left - x, 0, x - box.right)
    const dy = Math.max(box.top - y, 0, y - box.bottom)
    return smoothstep(MARGIN, MARGIN + FEATHER, Math.hypot(dx, dy))
  }

  // Pieces waiting to be stroked, as x0 y0 x1 y1, one list per opacity level.
  const inkPieces: number[][] = Array.from({ length: LEVELS + 1 }, () => [])
  const coralPieces: number[][] = Array.from({ length: LEVELS + 1 }, () => [])

  const draw = () => {
    const pointer = loop.now
    const closing = smoothstep(TEXT_GONE, CLEARING_CLOSED, flown)

    /** Cuts a straight line into pieces, bends them around the pointer and files each one by its opacity. */
    const line = (x0: number, y0: number, x1: number, y1: number, strength0: number, strength1: number) => {
      const count = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / PIECE))
      let lastX = 0
      let lastY = 0
      let lastAlpha = 0
      for (let i = 0; i <= count; i += 1) {
        const t = i / count
        let x = x0 + (x1 - x0) * t
        let y = y0 + (y1 - y0) * t
        const dx = x - pointer.x
        const dy = y - pointer.y
        const near = dx * dx + dy * dy
        const push = (pointer.on * BEND * Math.exp(0.5 - near / (2 * BEND_REACH * BEND_REACH))) / BEND_REACH
        x += dx * push
        y += dy * push
        let clear = clearOf(rulerBox, x, y)
        for (const box of heroBoxes) clear = Math.min(clear, Math.max(closing, clearOf(box, x, y)))
        const alpha = clear * (strength0 + (strength1 - strength0) * t)
        if (i > 0) {
          // The fainter end decides, so no piece reaches into the text.
          const both = Math.min(alpha, lastAlpha)
          const tint = pointer.on * Math.exp(-near / (2 * TINT_REACH * TINT_REACH))
          inkPieces[Math.round(both * (1 - tint) * LEVELS)]?.push(lastX, lastY, x, y)
          coralPieces[Math.round(both * tint * LEVELS)]?.push(lastX, lastY, x, y)
        }
        lastX = x
        lastY = y
        lastAlpha = alpha
      }
    }

    // The corridor's section, measured from the vanishing point at the depth of the screen.
    const left = -vanishX * OVERSIZE
    const right = (width - vanishX) * OVERSIZE
    const top = -vanishY * OVERSIZE
    const bottom = (height - vanishY) * OVERSIZE
    const scaleAt = (depth: number) => perspective / (perspective + depth)
    /** Lines come out of the distance instead of starting at a hard edge. */
    const strengthAt = (scale: number) => smoothstep(0.14, 0.7, scale)

    const farthest = scaleAt(FRAMES * FRAME_GAP)
    const rail = (x: number, y: number) => {
      line(vanishX + x * farthest, vanishY + y * farthest, vanishX + x, vanishY + y, strengthAt(farthest), 1)
    }
    for (let i = 0; i <= RAILS_X; i += 1) {
      const x = left + ((right - left) * i) / RAILS_X
      rail(x, top)
      rail(x, bottom)
    }
    for (let i = 1; i < RAILS_Y; i += 1) {
      const y = top + ((bottom - top) * i) / RAILS_Y
      rail(left, y)
      rail(right, y)
    }

    // The frames are what moves: the camera passes one every FRAME_GAP and a new one appears at the far end.
    const travelled = (flown * STEP) % FRAME_GAP
    for (let i = 0; i <= FRAMES; i += 1) {
      const scale = scaleAt(i * FRAME_GAP - travelled)
      const strength = strengthAt(scale)
      const [l, r, t, b] = [vanishX + left * scale, vanishX + right * scale, vanishY + top * scale, vanishY + bottom * scale]
      line(l, t, r, t, strength, strength)
      line(l, b, r, b, strength, strength)
      line(l, t, l, b, strength, strength)
      line(r, t, r, b, strength, strength)
    }

    pen.clearRect(0, 0, width, height)
    const stroke = (pieces: number[][], color: string, alpha: number) => {
      pen.strokeStyle = color
      pieces.forEach((list, level) => {
        if (level > 0 && list.length) {
          pen.globalAlpha = (level / LEVELS) * alpha
          pen.beginPath()
          for (let i = 0; i < list.length; i += 4) {
            // A piece that starts where the last one ended goes on with the same stroke, which is much cheaper.
            if (i === 0 || list[i] !== list[i - 2] || list[i + 1] !== list[i - 1]) pen.moveTo(list[i]!, list[i + 1]!)
            pen.lineTo(list[i + 2]!, list[i + 3]!)
          }
          pen.stroke()
        }
        list.length = 0
      })
    }
    stroke(inkPieces, ink, INK_ALPHA)
    stroke(coralPieces, coral, CORAL_ALPHA)

    glow.style.transform = `translate3d(${pointer.x.toFixed(1)}px, ${pointer.y.toFixed(1)}px, 0)`
    glow.style.opacity = pointer.on.toFixed(3)
  }

  const loop = easeLoop(draw)
  const unfollow = followPointer(pin, loop)
  const onFly = () => {
    locate()
    draw()
  }
  const onTheme = () => {
    readTheme()
    draw()
  }

  // The first callback of the observer comes with the size at mount, so it also makes the first drawing.
  const sizer = new ResizeObserver(() => {
    fit()
    locate()
    draw()
  })
  const themer = new MutationObserver(onTheme)
  const system = matchMedia('(prefers-color-scheme: dark)')

  readTheme()
  scene.append(canvas)
  sizer.observe(pin)
  themer.observe(document.documentElement, { attributeFilter: ['data-theme', 'data-palette'] })
  system.addEventListener('change', onTheme)
  journey.addEventListener(FLY_EVENT, onFly)

  return () => {
    unfollow()
    sizer.disconnect()
    themer.disconnect()
    system.removeEventListener('change', onTheme)
    journey.removeEventListener(FLY_EVENT, onFly)
    canvas.remove()
    glow.removeAttribute('style')
  }
}
