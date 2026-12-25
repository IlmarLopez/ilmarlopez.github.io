/**
 * M-25: the portrait of About, written with lines of code. The page ships the plain cut-out photograph; this draws
 * over it. The letters are windows onto a toned, sharpened copy of the photograph, so the face keeps its detail,
 * and the outline is in the accent. A round lens shows the photograph under the pointer, and a click or the button
 * shows it: whole on a dark page; on a light one only the face, so the outline and the shoulders stay written.
 *
 * Plain DOM code: AboutSection never hydrates. What does not depend on the colors (the letters, the tones, the
 * outline) is made once per size, so a change of theme or palette only repaints.
 */

const CODE =
  'func handler(ctx context.Context, req Request) (Response, error) { if err := req.Validate(); err != nil { return Bad(err) } def process(event): for record in event["Records"]: queue.send(record) return ok(201) '

/** The oval, as shares of the picture, that fades the shoulders where the photograph cut them. base.css has the same. */
const OVAL = { x: 0.5, y: 0.424, rx: 0.39, ry: 0.592 }
/** The part that turns into the photograph, hair to chin, and where inside it the fade begins. */
const FACE = { x: 0.5, y: 0.36, rx: 0.33, ry: 0.42, solid: 0.68 }
const WRITE_MS = 1800
/** The tones are computed at most this wide: the letters are windows, so more would not show. */
const TONE_WIDTH = 480

type Canvas = HTMLCanvasElement

function canvas(width: number, height: number): [Canvas, CanvasRenderingContext2D] {
  const element = document.createElement('canvas')
  element.width = width
  element.height = height
  const context = element.getContext('2d', { willReadFrequently: width <= TONE_WIDTH })
  if (!context) throw new Error('No 2D canvas')
  return [element, context]
}

/** Lets the browser paint and answer between two heavy steps. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve))

/** Fades a canvas with an oval: opaque up to `solid`, gone at `gone` (shares of the radius). */
function fade(context: CanvasRenderingContext2D, width: number, height: number, solid: number, gone: number, oval = OVAL) {
  context.save()
  context.globalCompositeOperation = 'destination-in'
  context.translate(oval.x * width, oval.y * height)
  context.scale(oval.rx * width, oval.ry * height)
  const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1)
  gradient.addColorStop(0, '#000')
  gradient.addColorStop(solid, '#000')
  gradient.addColorStop(gone, 'transparent')
  context.fillStyle = gradient
  context.fillRect(-3, -3, 6, 6)
  context.restore()
}

/** The photograph faded by an oval: by default the one the tones are read from. */
function faded(image: HTMLImageElement, width: number, height: number, solid = 0.76, oval = OVAL) {
  const [element, context] = canvas(width, height)
  context.drawImage(image, 0, 0, width, height)
  fade(context, width, height, solid, 1, oval)
  return element
}

/**
 * How dark or light each point is, from 0 to 1, and how much of the person is there. Levels come from the head, so
 * a black shirt does not flatten the face, and local contrast is added, which is what makes eyes and mouth read.
 */
async function measure(photo: Canvas, width: number, height: number) {
  const [, sharp] = canvas(width, height)
  sharp.drawImage(photo, 0, 0, width, height)
  // A blur by shrinking and growing: `ctx.filter` is not in every browser.
  const [small, shrink] = canvas(Math.ceil(width / 14), Math.ceil(height / 14))
  shrink.drawImage(photo, 0, 0, small.width, small.height)
  const [, soft] = canvas(width, height)
  soft.imageSmoothingQuality = 'high'
  soft.drawImage(small, 0, 0, width, height)

  const data = sharp.getImageData(0, 0, width, height).data
  const around = soft.getImageData(0, 0, width, height).data
  await breathe()
  const light = (of: Uint8ClampedArray, i: number) => (0.2126 * of[i]! + 0.7152 * of[i + 1]! + 0.0722 * of[i + 2]!) / 255
  const head: number[] = []
  for (let i = 0; i < data.length * 0.66; i += 64) if (data[i + 3]! > 200) head.push(light(data, i))
  head.sort((a, b) => a - b)
  const low = head[Math.floor(head.length * 0.04)] ?? 0
  const high = head[Math.floor(head.length * 0.96)] ?? 1

  const values = new Float32Array(width * height)
  const alpha = new Uint8ClampedArray(width * height)
  for (let p = 0, i = 0; p < values.length; p++, i += 4) {
    const l = light(data, i)
    values[p] = Math.min(1, Math.max(0, (l - low) / (high - low || 1) + (l - light(around, i)) * 2.4))
    alpha[p] = data[i + 3]!
  }
  return { width, height, values, alpha }
}

/** The letters, row by row, in any color: only their shape is used. */
function letters(width: number, height: number, dpr: number) {
  const [element, context] = canvas(width * dpr, height * dpr)
  context.scale(dpr, dpr)
  const cell = Math.max(3.6, width / 128)
  const line = cell * 1.5
  // A monospace letter is about 0.6 em wide: one row is then one call.
  context.font = `800 ${(cell * 1.67).toFixed(2)}px ui-monospace, "SF Mono", Menlo, monospace`
  context.textBaseline = 'top'
  const perRow = Math.ceil(width / cell) + 2
  const text = CODE.repeat(Math.ceil((perRow * Math.ceil(height / line)) / CODE.length) + 1)
  for (let row = 0; row * line < height; row++) context.fillText(text.slice(row * perRow, (row + 1) * perRow), 0, row * line)
  return element
}

/** A thin ring around the person: the silhouette grown a little, less itself, faded like the picture. */
function outline(image: HTMLImageElement, width: number, height: number, grow: number) {
  const [element, context] = canvas(width, height)
  for (let step = 0; step < 16; step++) {
    const angle = (step / 16) * 2 * Math.PI
    context.drawImage(image, Math.cos(angle) * grow, Math.sin(angle) * grow, width, height)
  }
  context.globalCompositeOperation = 'destination-out'
  context.drawImage(image, 0, 0, width, height)
  fade(context, width, height, 0.7, 0.96)
  return element
}

/** Mounts one portrait and returns what takes it down. */
export async function mountPortrait(figure: HTMLElement): Promise<() => void> {
  const image = figure.querySelector('img')
  const surface = figure.querySelector('canvas')
  const ring = figure.querySelector<HTMLElement>('.ring')
  const button = figure.closest('section')?.querySelector<HTMLButtonElement>('[data-portrait-toggle]')
  const screen = surface?.getContext('2d')
  const art = surface?.parentElement
  if (!image || !surface || !ring || !screen || !art) return () => {}

  image.loading = 'eager'
  await image.decode()

  const root = document.documentElement
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const system = matchMedia('(prefers-color-scheme: dark)')

  let parts: { width: number; height: number; photo: Canvas; face: Canvas; tones: Awaited<ReturnType<typeof measure>>; glyphs: Canvas; rim: Canvas } | null = null
  let painted: Canvas | null = null
  let accent = ''
  let dark = false
  let shown = 1
  let started = 0
  let frame = 0
  let full = false
  let gone = false
  const lens = { x: 0, y: 0, r: 0, toX: 0, toY: 0, toR: 0 }

  /** A color of the page as it is now. The probe has no transition, or it would answer with the previous one. */
  function color(token: string) {
    const probe = document.createElement('i')
    probe.style.cssText = `display:none;transition:none;color:var(${token})`
    figure.append(probe)
    const value = getComputedStyle(probe).color
    probe.remove()
    return value
  }

  async function build() {
    const width = art!.clientWidth
    const height = art!.clientHeight
    if (!width || !height || (parts && parts.width === width && parts.height === height)) return false
    const dpr = Math.min(devicePixelRatio || 1, 2)
    const photo = faded(image!, width * dpr, height * dpr)
    await breathe()
    const toneWidth = Math.min(width, TONE_WIDTH)
    const tones = await measure(photo, toneWidth, Math.round((toneWidth * height) / width))
    await breathe()
    const glyphs = letters(width, height, dpr)
    await breathe()
    const rim = outline(image!, width * dpr, height * dpr, 2.5 * dpr)
    const face = faded(image!, width * dpr, height * dpr, FACE.solid, FACE)
    if (gone) return false
    parts = { width, height, photo, face, tones, glyphs, rim }
    surface!.width = width * dpr
    surface!.height = height * dpr
    return true
  }

  /** What the colors depend on: it changes with the theme, the palette and the system's scheme. */
  const look = () => `${root.dataset.theme} ${root.dataset.palette} ${system.matches}`

  /** The tones in today's ink. */
  function tint({ tones }: NonNullable<typeof parts>) {
    accent = color('--color-accent')
    const [, one] = canvas(1, 1)
    one.fillStyle = color('--color-ink')
    one.fillRect(0, 0, 1, 1)
    const [r, g, b] = one.getImageData(0, 0, 1, 1).data as unknown as [number, number, number]
    // Light ink means a dark page: then the light of the photograph is what gets written.
    dark = r + g + b > 382

    const [tone, toneContext] = canvas(tones.width, tones.height)
    const pixels = toneContext.createImageData(tones.width, tones.height)
    for (let p = 0, i = 0; p < tones.values.length; p++, i += 4) {
      const v = dark ? tones.values[p]! ** 1.35 : (1 - tones.values[p]!) ** 0.95
      pixels.data[i] = r
      pixels.data[i + 1] = g
      pixels.data[i + 2] = b
      pixels.data[i + 3] = tones.alpha[p]! * Math.min(1, 0.04 + 1.15 * v)
    }
    toneContext.putImageData(pixels, 0, 0)
    return tone
  }

  /** The letters take the tones, and the outline takes the accent. */
  function compose({ glyphs, rim }: NonNullable<typeof parts>, tone: Canvas) {
    const [picture, context] = canvas(surface!.width, surface!.height)
    context.drawImage(glyphs, 0, 0)
    context.globalCompositeOperation = 'source-in'
    context.drawImage(tone, 0, 0, picture.width, picture.height)
    // A faint copy under the letters holds the volume together.
    context.globalCompositeOperation = 'destination-over'
    context.globalAlpha = 0.55
    context.drawImage(tone, 0, 0, picture.width, picture.height)
    context.globalAlpha = 1
    const [ringLayer, ringContext] = canvas(picture.width, picture.height)
    ringContext.drawImage(rim, 0, 0)
    ringContext.globalCompositeOperation = 'source-in'
    ringContext.fillStyle = accent
    ringContext.fillRect(0, 0, picture.width, picture.height)
    context.globalCompositeOperation = 'source-over'
    context.drawImage(ringLayer, 0, 0)
    painted = picture
  }

  /** The colors: the only work a change of theme or palette needs. */
  function paint() {
    if (parts) compose(parts, tint(parts))
  }

  /** The same in two tasks, for when the page is busy arriving. Again, if the colors changed in between. */
  async function paintInSteps() {
    let seen = ''
    while (!gone && parts && seen !== look()) {
      seen = look()
      const tone = tint(parts)
      await breathe()
      compose(parts, tone)
      await breathe()
    }
  }

  function draw() {
    if (!parts || !painted) return
    const scale = surface!.width / parts.width
    screen!.clearRect(0, 0, surface!.width, surface!.height)
    // Written from the top down.
    const rows = Math.ceil(surface!.height * shown)
    if (rows) screen!.drawImage(painted, 0, 0, surface!.width, rows, 0, 0, surface!.width, rows)
    if (lens.r > 1) {
      screen!.save()
      screen!.beginPath()
      screen!.arc(lens.x * scale, lens.y * scale, lens.r * scale, 0, 2 * Math.PI)
      screen!.clip()
      // The lens is the photograph. Grown past a lens on a light page, it is the face laid over the drawing.
      if (!dark && (full || lens.r > radius() + 1)) screen!.drawImage(parts.face, 0, 0)
      else {
        screen!.clearRect(0, 0, surface!.width, surface!.height)
        screen!.drawImage(parts.photo, 0, 0)
      }
      screen!.restore()
    }
    if (shown > 0 && shown < 1) {
      screen!.fillStyle = accent
      screen!.fillRect(surface!.width * 0.1, rows, surface!.width * 0.8, 2 * scale)
    }
    ring!.style.opacity = !full && lens.r > 4 ? '1' : '0'
    ring!.style.setProperty('--d', `${lens.r * 2}px`)
    ring!.style.translate = `${lens.x}px ${lens.y}px`
  }

  function tick(now: number) {
    if (started) {
      const t = Math.min(1, Math.max(0, (now - started) / WRITE_MS))
      shown = 1 - (1 - t) ** 2
      if (t === 1) {
        started = 0
        figure.dataset.written = ''
      }
    }
    lens.x += (lens.toX - lens.x) * 0.18
    lens.y += (lens.toY - lens.y) * 0.18
    lens.r += (lens.toR - lens.r) * 0.14
    const moving = Math.abs(lens.toR - lens.r) + Math.abs(lens.toX - lens.x) + Math.abs(lens.toY - lens.y) > 0.4
    if (!moving) Object.assign(lens, { x: lens.toX, y: lens.toY, r: lens.toR })
    draw()
    frame = started || moving ? requestAnimationFrame(tick) : 0
  }

  /** Eases to the lens's target, or jumps there with reduced motion and for the keyboard. */
  function go(instant = false) {
    if (instant || still.matches) {
      Object.assign(lens, { x: lens.toX, y: lens.toY, r: lens.toR })
      draw()
      if (!started) return
    }
    frame ||= requestAnimationFrame(tick)
  }

  const reach = () => Math.hypot(parts?.width ?? 0, parts?.height ?? 0)
  const radius = () => (parts?.width ?? 0) * 0.19

  function aim(x: number, y: number) {
    const box = art!.getBoundingClientRect()
    lens.toX = x - box.left
    lens.toY = y - box.top
  }

  function toggle(point: { x: number; y: number } | null, instant: boolean) {
    full = !full
    figure.toggleAttribute('data-full', full)
    if (button) button.textContent = full ? 'Show the code portrait' : 'Show the photo'
    const box = art!.getBoundingClientRect()
    aim(point?.x ?? box.left + box.width / 2, point?.y ?? box.top + box.height / 2)
    if (full && lens.r < 2) Object.assign(lens, { x: lens.toX, y: lens.toY })
    lens.toR = full ? reach() : 0
    go(instant)
  }

  function onPointer(event: PointerEvent) {
    if (full) return
    aim(event.clientX, event.clientY)
    if (lens.r < 2) Object.assign(lens, { x: lens.toX, y: lens.toY })
    lens.toR = radius()
    go()
  }
  // A finger coming down is usually about to scroll the page: it opens no lens until it moves along the portrait.
  const onDown = (event: PointerEvent) => event.pointerType !== 'touch' && onPointer(event)
  function onLeave() {
    if (full) return
    lens.toR = 0
    go()
  }
  const onClick = (event: MouseEvent) => toggle({ x: event.clientX, y: event.clientY }, false)
  // A click made by a key has no detail: it is not animated.
  const onButton = (event: MouseEvent) => toggle(null, event.detail === 0)

  async function resize() {
    if (await build()) {
      await breathe()
      await paintInSteps()
      if (full) lens.toR = lens.r = reach()
      draw()
    }
  }
  // A portrait nowhere near the screen is repainted when it comes back, so a change of theme there costs nothing.
  let stale = false
  function repaint() {
    stale = !inView(200)
    if (stale) return
    paint()
    draw()
  }

  const inView = (margin = 0) => {
    const box = art!.getBoundingClientRect()
    return box.bottom > -margin && box.top < innerHeight + margin
  }

  await build()
  await breathe()
  await paintInSteps()
  if (gone || !parts) return () => {}

  // What is already on screen is left as it is; only a portrait nobody has seen is written when it arrives.
  const writer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      writer.disconnect()
      started = performance.now()
      frame ||= requestAnimationFrame(tick)
    },
    { threshold: 0.3 },
  )
  if (still.matches || inView()) figure.dataset.written = ''
  else {
    shown = 0
    writer.observe(art)
  }
  draw()
  figure.dataset.ready = ''
  if (button) button.hidden = false

  let resizing = 0
  const returner = new IntersectionObserver(([entry]) => entry?.isIntersecting && stale && repaint(), { rootMargin: '200px 0px' })
  returner.observe(art)
  const sizer = new ResizeObserver(() => {
    cancelAnimationFrame(resizing)
    resizing = requestAnimationFrame(resize)
  })
  sizer.observe(art)
  const themer = new MutationObserver(repaint)
  themer.observe(root, { attributeFilter: ['data-theme', 'data-palette'] })
  system.addEventListener('change', repaint)
  art.addEventListener('pointermove', onPointer)
  art.addEventListener('pointerdown', onDown)
  art.addEventListener('pointerleave', onLeave)
  art.addEventListener('pointercancel', onLeave)
  art.addEventListener('click', onClick)
  button?.addEventListener('click', onButton)

  return () => {
    gone = true
    cancelAnimationFrame(frame)
    cancelAnimationFrame(resizing)
    writer.disconnect()
    returner.disconnect()
    sizer.disconnect()
    themer.disconnect()
    system.removeEventListener('change', repaint)
    button?.removeEventListener('click', onButton)
  }
}
