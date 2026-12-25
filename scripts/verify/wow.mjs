// AC-116 to AC-127 (spec 002): the three moments of the home page. The first one is the year behind the cards of
// the flight: hidden at rest, one at a time, and only where there is a flight and room for it. The second is the
// Work stack: it opens and a pulse climbs it, once when it is first seen and once for each project picked. The third
// is the closing: Contact on the graphite field, with a question as wide as the page that rises into place once.
import { eventually, main, VIEWPORTS } from './lib/browser.mjs'
import { assertEqual, soft } from './lib/check.mjs'
import { STOPS, flyTo } from './lib/journey.mjs'
import { setKey } from './lib/web3forms.mjs'

/** Not the year the site was built in: the year of the running role must come from the visitor's clock. */
const TODAY = '2027-03-10T12:00:00'
/** The year at each stop: Now, Stori, Home & Media, California Web, UTT. */
const YEARS = [[], ['2027'], ['2021'], ['2017'], []]
/** A tall screen has the year from 48rem wide and 56rem high; a wide one from 75rem, to have a margin for it. */
const TOO_NARROW = { width: 767, height: 1024 }
const TOO_SHORT = { width: 768, height: 895 }
const WIDE_WITH_NO_MARGIN = { width: 1199, height: 700 }
/**
 * Laptops, the narrowest and the shortest wide screens with a year, tablets and a tall monitor, and the tall
 * windows that are almost square (half of a large screen), where there is the least room under the card.
 */
const WITH_YEAR = [
  VIEWPORTS.tablet,
  VIEWPORTS.desktop,
  VIEWPORTS.wide,
  { width: 1200, height: 700 },
  { width: 1280, height: 620 },
  { width: 1366, height: 768 },
  { width: 1080, height: 1920 },
  { width: 1024, height: 1366 },
  { width: 768, height: 896 },
  { width: 900, height: 950 },
  { width: 960, height: 960 },
  { width: 1000, height: 1000 },
  { width: 1199, height: 1200 },
]

/** The years that can be seen right now. */
const seen = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.years > i')]
      .filter((el) => el.checkVisibility({ visibilityProperty: true }) && Number(getComputedStyle(el).opacity) > 0)
      .map((el) => el.dataset.head + el.dataset.tail),
  )

async function home(open, options) {
  const site = await open(options)
  await site.page.clock.setFixedTime(TODAY)
  await site.goto('/')
  return site
}

/** The stacks' entrance takes under 1.5 s; this is when nothing of it may still be running. */
const SETTLED = { timeout: 4000 }

/** The depth of every plate of the project on screen, bottom first, and whether its labels show. */
const stack = (page) =>
  page.evaluate(() => {
    const panel = document.querySelector('.wk-panel[data-active]') ?? document.querySelector('.wk-panel')
    return {
      entrance: panel.querySelector('.wk-stage').dataset.entrance ?? null,
      depths: [...panel.querySelectorAll('.plate')].map((el) => Math.round(new DOMMatrix(getComputedStyle(el).transform).m43)),
      labels: [...new Set([...panel.querySelectorAll('.tag')].map((el) => Number(getComputedStyle(el).opacity)))],
    }
  })
const OPEN = { depths: [0, 54, 108], labels: [1] }
const CLOSED = { depths: [0, 6, 12], labels: [0] }
const shape = async (page) => {
  const { depths, labels } = await stack(page)
  return { depths, labels }
}

/** What is animating in the stacks: whose, which layer, when, and which properties. */
const running = (page) =>
  page.evaluate(() =>
    document.getAnimations().flatMap((animation) => {
      const el = animation.effect.target
      if (!animation.animationName || !el?.closest('.wk-stage')) return []
      return [
        {
          panel: el.closest('.wk-panel').id,
          layer: Number(el.closest('.plate').style.getPropertyValue('--i')),
          name: animation.animationName.replace(/-[0-9a-f]+$/, ''),
          delay: Math.round(animation.effect.getTiming().delay),
          properties: [...new Set(animation.effect.getKeyframes().flatMap((frame) => Object.keys(frame)))].filter(
            (key) => !['offset', 'computedOffset', 'easing', 'composite'].includes(key),
          ),
        },
      ]
    }),
  )
const count = (page) => async () => (await running(page)).length

/** Scrolls so that this much of the first stack shows above the bottom edge; negative leaves it below the fold. */
const showStack = (page, share) =>
  page.evaluate((part) => {
    const box = document.querySelector('.wk-stage').getBoundingClientRect()
    window.scrollTo({ top: box.top + window.scrollY - window.innerHeight + box.height * part, behavior: 'instant' })
  }, share)

/**
 * For a page whose scripts are being held back: the whole document is in and laid out with its fonts. Until then
 * what was scrolled into view can still be pushed out of it by the rest arriving.
 */
async function parsed(page) {
  // Not "the footer is there": on a slow host it is in the document before the page has its full height.
  // Polled, and not document.fonts.ready: WebKit does not resolve that while a module script is held, and
  // an evaluate has no timeout of its own.
  await page.waitForFunction(() => document.readyState !== 'loading' && document.fonts.status === 'loaded')
}

/** Loads the home and comes close enough for Work to wake, with its stack still out of view. */
async function nearWork(open, options) {
  const site = await open(options)
  await site.goto('/')
  await showStack(site.page, -0.2)
  await eventually(async () => (await stack(site.page)).entrance, 'closed', SETTLED)
  return site
}

/** The closing question: whether the plugin has marked it, and what each of its lines looks like. */
const question = (page) =>
  page.evaluate(() => {
    const q = document.querySelector('#contact .big')
    // 1 in place, 0 wholly under the edge of its line (past what the clip lets through), 0.5 anywhere between.
    const lines = [...q.querySelectorAll('.line > span')].map((el) => {
      const down = new DOMMatrix(getComputedStyle(el).transform).m42
      if (down === 0) return 1
      const clipped = getComputedStyle(el.parentElement).clipPath !== 'none'
      return clipped && down >= el.offsetHeight + 0.25 * parseFloat(getComputedStyle(el).fontSize) ? 0 : 0.5
    })
    return { rise: q.dataset.rise ?? null, lines }
  })
const WAITING = { rise: 'waiting', lines: [0, 0] }
const SHOWN = [1, 1]

/** What is animating in the question. */
const rising = (page) =>
  page.evaluate(() =>
    document.getAnimations().flatMap((animation) => {
      const el = animation.effect.target
      if (!animation.animationName || !el?.closest('#contact .big')) return []
      return [
        {
          delay: Math.round(animation.effect.getTiming().delay),
          properties: [...new Set(animation.effect.getKeyframes().flatMap((frame) => Object.keys(frame)))].filter(
            (key) => !['offset', 'computedOffset', 'easing', 'composite'].includes(key),
          ),
        },
      ]
    }),
  )

/** Scrolls so that this much of the question shows above the bottom edge; negative leaves it below the fold. */
const showQuestion = (page, share) =>
  page.evaluate((part) => {
    const box = document.querySelector('#contact .big').getBoundingClientRect()
    window.scrollTo({ top: box.top + window.scrollY - window.innerHeight + box.height * part, behavior: 'instant' })
  }, share)

await main('wow', async (t, { base, open }) => {
  // The closing as it is without a sending key: the question and "Say hi". With one it is verify:contact's sentence.
  const plain = async (options) => {
    const site = await open(options)
    await setKey(site.page, base, '')
    return site
  }

  await t.check('no year shows at rest: the first frame is the hero and the first card', async () => {
    const site = await home(open)
    try {
      const s = soft()
      s.equal(await seen(site.page), [], 'years on screen before any scroll')
      s.equal(site.problems, [], 'console problems')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('each stop of the flight shows its year, in full, and never two at once on the way', async () => {
    const s = soft()
    for (const viewport of [VIEWPORTS.tablet, VIEWPORTS.desktop, VIEWPORTS.wide]) {
      const site = await home(open, { viewport })
      try {
        for (const [i, p] of STOPS.entries()) {
          await flyTo(site.page, p)
          s.equal(await seen(site.page), YEARS[i], `${viewport.name}: years at ${p}`)
          if (!YEARS[i].length) continue
          const full = await site.page.evaluate(() => [...document.querySelectorAll('.years > i')].some((el) => getComputedStyle(el).opacity === '1'))
          s.ok(full, `${viewport.name}: the year at ${p} is not at full strength`)
        }
        for (let p = 0; p <= 1; p += 0.025) {
          await flyTo(site.page, p)
          const now = await seen(site.page)
          s.ok(now.length <= 1, `${viewport.name}: at ${p.toFixed(3)} there are two years, ${JSON.stringify(now)}`)
        }
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('the year is painted in outline, clear of the card in front and of the ruler, on the page margin', async () => {
    const s = soft()
    const inDark = [VIEWPORTS.desktop, { width: 768, height: 896 }].map((viewport) => ({ viewport, colorScheme: 'dark' }))
    for (const { viewport, colorScheme } of [...WITH_YEAR.map((viewport) => ({ viewport, colorScheme: 'light' })), ...inDark]) {
      const site = await home(open, { viewport, colorScheme })
      try {
        for (const [i, p] of STOPS.entries()) {
          if (!YEARS[i].length) continue
          await flyTo(site.page, p)
          const found = await site.page.evaluate((front) => {
            const year = [...document.querySelectorAll('.years > i')].find((el) => getComputedStyle(el).opacity === '1')
            const box = year.getBoundingClientRect()
            const card = document.querySelectorAll('.card')[front].getBoundingClientRect()
            const view = document.querySelector('.years').getBoundingClientRect()
            const ruler = document.querySelector('.depth').getBoundingClientRect()
            const style = getComputedStyle(year)
            // The colors as painted: the same color written two ways (oklch, oklab) must compare as the same.
            const rgba = (color) => {
              const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
              pen.fillStyle = color
              pen.fillRect(0, 0, 1, 1)
              return [...pen.getImageData(0, 0, 1, 1).data]
            }
            const fill = rgba(style.color)
            const stroke = rgba(style.webkitTextStrokeColor)
            return {
              // The fill is the paper: without a stroke of another color there is nothing to see.
              outline: parseFloat(style.webkitTextStrokeWidth) >= 1 && stroke[3] === 255 && stroke.some((channel, i) => Math.abs(channel - fill[i]) > 20),
              aligned: Math.abs(box.left - ruler.left) < 1,
              uncovered: box.right <= card.left || box.left >= card.right || box.bottom <= card.top || box.top >= card.bottom,
              inside: box.left >= view.left && box.right <= view.right && box.top >= view.top,
              clear: box.bottom <= ruler.top,
              giant: parseFloat(style.fontSize) >= 120,
            }
          }, i - 1)
          s.equal(found, { outline: true, aligned: true, uncovered: true, inside: true, clear: true, giant: true }, `${viewport.width}×${viewport.height} ${colorScheme} at ${p}`)
        }
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('a card taller than usual, or a smaller browser font, still leaves the year uncovered', async () => {
    const s = soft()
    const cases = [
      { what: 'two-line title, almost square', viewport: { width: 1320, height: 1320 } },
      { what: 'web fonts blocked', viewport: { width: 1200, height: 1200 }, blockFonts: true },
      { what: 'browser font 12px', viewport: { width: 1000, height: 1000 }, fontSize: 12 },
      { what: 'browser font 9px', viewport: { width: 768, height: 896 }, fontSize: 9 },
      { what: 'resized from a wide window', viewport: { width: 1920, height: 1080 }, resizeTo: { width: 900, height: 950 } },
    ]
    for (const { what, viewport, blockFonts, fontSize, resizeTo } of cases) {
      const site = await open({ viewport })
      try {
        if (blockFonts) await site.page.route('**/*.woff2', (route) => route.abort())
        if (fontSize) {
          const devtools = await site.page.context().newCDPSession(site.page)
          await devtools.send('Page.setFontSizes', { fontSizes: { standard: fontSize } })
        }
        await site.page.clock.setFixedTime(TODAY)
        await site.goto('/')
        if (resizeTo) await site.page.setViewportSize(resizeTo)
        for (const [i, p] of STOPS.entries()) {
          if (!YEARS[i].length) continue
          await flyTo(site.page, p)
          const covered = await site.page.evaluate((front) => {
            const year = [...document.querySelectorAll('.years > i')].find((el) => getComputedStyle(el).opacity === '1')
            if (!year || !year.checkVisibility({ visibilityProperty: true })) return 'no year'
            const box = year.getBoundingClientRect()
            const card = document.querySelectorAll('.card')[front].getBoundingClientRect()
            const w = Math.max(0, Math.min(box.right, card.right) - Math.max(box.left, card.left))
            const h = Math.max(0, Math.min(box.bottom, card.bottom) - Math.max(box.top, card.top))
            return w && h ? `${Math.round(h)}px of the year under the card` : 'clear'
          }, i - 1)
          s.equal(covered, 'clear', `${what} (${site.page.viewportSize().width}×${site.page.viewportSize().height}) at ${p}`)
        }
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('a taller ruler, as a large minimum font makes it, stays clear of the year', async () => {
    const s = soft()
    for (const viewport of [{ width: 768, height: 1024 }, VIEWPORTS.desktop]) {
      const site = await home(open, { viewport })
      try {
        await site.page.addStyleTag({ content: '.depth ol { font-size: 32px !important }' })
        for (const [i, p] of STOPS.entries()) {
          if (!YEARS[i].length) continue
          await flyTo(site.page, p)
          const over = await site.page.evaluate(() => {
            const year = [...document.querySelectorAll('.years > i')].find((el) => getComputedStyle(el).opacity === '1')
            return Math.max(0, Math.round(year.getBoundingClientRect().bottom - document.querySelector('.depth').getBoundingClientRect().top))
          })
          s.equal(over, 0, `${viewport.width}×${viewport.height} at ${p}: px of the year over the ruler`)
        }
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('with no room for a giant year there is none, and it comes back with the room', async () => {
    const s = soft()
    for (const { viewport, fontSize } of [
      { viewport: { width: 576, height: 672 }, fontSize: 12 },
      { viewport: { width: 432, height: 504 }, fontSize: 9 },
      { viewport: { width: 1200, height: 340 } },
    ]) {
      const site = await open({ viewport })
      try {
        if (fontSize) {
          const devtools = await site.page.context().newCDPSession(site.page)
          await devtools.send('Page.setFontSizes', { fontSizes: { standard: fontSize } })
        }
        await site.page.clock.setFixedTime(TODAY)
        await site.goto('/')
        await flyTo(site.page, 0.25)
        s.equal(await seen(site.page), [], `${viewport.width}×${viewport.height}: a year smaller than the name`)
        if (!fontSize) {
          // Only the height: the cards and the ruler keep their size, so nothing but the layer says it changed.
          await site.page.setViewportSize({ width: viewport.width, height: 800 })
          await flyTo(site.page, 0.25)
          s.equal(await eventually(() => seen(site.page), YEARS[1]), YEARS[1], 'after the window grows taller')
        }
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('between two roles the year moves with the camera and fades, and at a stop it sits still', async () => {
    const site = await home(open)
    try {
      const first = () =>
        site.page.evaluate(() => {
          const el = document.querySelector('.years > i')
          return { opacity: Number(el.style.opacity), rise: new DOMMatrix(getComputedStyle(el).transform).m42, inline: [...el.style].sort() }
        })
      const s = soft()
      await flyTo(site.page, 0.15)
      const before = await first()
      s.ok(before.opacity > 0 && before.opacity < 1 && before.rise > 1, `on the way to Stori: ${JSON.stringify(before)}`)
      await flyTo(site.page, 0.25)
      const there = await first()
      s.ok(there.opacity === 1 && Math.abs(there.rise) < 0.5, `at Stori: ${JSON.stringify(there)}`)
      s.equal(there.inline, ['opacity', 'transform'], 'properties the flight writes on a year')
      await flyTo(site.page, 0.35)
      const after = await first()
      s.ok(after.opacity > 0 && after.opacity < 1 && after.rise < -1, `leaving Stori: ${JSON.stringify(after)}`)
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('with forced colors, which would fill the digits solid, there is no year', async () => {
    const site = await home(open)
    try {
      await site.page.emulateMedia({ forcedColors: 'active' })
      await flyTo(site.page, 0.25)
      assertEqual(await seen(site.page), [], 'years on screen')
    } finally {
      await site.close()
    }
  })

  await t.check('the year is decoration: not text of the page, not read, not clickable, behind the cards', async () => {
    const site = await home(open)
    try {
      await flyTo(site.page, 0.5)
      const found = await site.page.evaluate(() => {
        const layer = document.querySelector('.years')
        const style = getComputedStyle(layer)
        return { text: layer.textContent.trim(), hidden: layer.getAttribute('aria-hidden'), clicks: style.pointerEvents, behind: Number(style.zIndex) < 0 }
      })
      assertEqual(found, { text: '', hidden: 'true', clicks: 'none', behind: true }, 'the layer of the years')
    } finally {
      await site.close()
    }
  })

  for (const [who, options] of [
    ['reduced motion', { reducedMotion: 'reduce' }],
    ['no JavaScript', { javaScriptEnabled: false }],
    ['a phone', { viewport: VIEWPORTS.phone, touch: true }],
    ['a tall window under 48rem', { viewport: TOO_NARROW }],
    ['a tall window with no room under the card', { viewport: TOO_SHORT }],
    ['a wide window under 75rem', { viewport: WIDE_WITH_NO_MARGIN }],
  ]) {
    await t.check(`${who}: no year anywhere down the page`, async () => {
      const site = await home(open, options)
      try {
        const s = soft()
        // With scripts off nothing in the page can be asked to scroll, so the whole page is read where it is.
        for (const ratio of options.javaScriptEnabled === false ? [0] : [0, 0.15, 0.3, 0.5]) {
          await site.page.evaluate((r) => window.scrollTo({ top: r * document.body.scrollHeight, behavior: 'instant' }), ratio)
          await site.page.waitForTimeout(400)
          s.equal(await seen(site.page), [], `years at ${ratio} of the page`)
        }
        s.done()
      } finally {
        await site.close()
      }
    })
  }

  await t.check('the Work stack waits closed out of view, then opens and pulses from the bottom layer up, once', async () => {
    const s = soft()
    for (const { name, viewport, open: expected } of [
      { name: 'desktop', viewport: VIEWPORTS.desktop, open: OPEN },
      { name: 'phone', viewport: VIEWPORTS.phone, open: { depths: [0, 44, 88], labels: [1] } },
    ]) {
      const site = await nearWork(open, { viewport })
      try {
        s.equal(await shape(site.page), CLOSED, `${name}: out of view`)
        await showStack(site.page, 0.2)
        await site.page.waitForTimeout(200)
        s.equal((await stack(site.page)).entrance, 'closed', `${name}: with a fifth of it in view`)

        await showStack(site.page, 1)
        await eventually(async () => (await stack(site.page)).entrance, 'play', SETTLED)
        const animations = await running(site.page)
        const delays = (kind) => animations.filter((a) => a.name === kind).sort((a, b) => a.layer - b.layer).map((a) => a.delay)
        s.equal(delays('open'), [0, 60, 120], `${name}: the layers open bottom first`)
        s.equal(delays('label'), [300, 300, 300], `${name}: the labels follow`)
        s.equal(delays('pulse'), [600, 720, 840], `${name}: the pulse climbs as the stack settles`)
        s.equal([...new Set(animations.flatMap((a) => a.properties))].sort(), ['opacity', 'transform'], `${name}: animated properties`)

        await eventually(count(site.page), 0, SETTLED)
        s.equal(await running(site.page), [], `${name}: still running after it`)
        s.equal(await shape(site.page), expected, `${name}: once done`)
        await showStack(site.page, -0.2)
        await showStack(site.page, 1)
        await site.page.waitForTimeout(200)
        s.equal(await running(site.page), [], `${name}: coming back does not play it again`)
        s.equal(site.problems, [], `${name}: console problems`)
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('the pulse lights each plate in the accent and leaves it dark, in both themes', async () => {
    const s = soft()
    for (const colorScheme of ['light', 'dark']) {
      const site = await nearWork(open, { colorScheme })
      try {
        await showStack(site.page, 1)
        await eventually(async () => (await stack(site.page)).entrance, 'play', SETTLED)
        const plates = await site.page.evaluate(() => {
          const pulses = document.getAnimations().filter((a) => a.animationName?.startsWith('pulse'))
          pulses.forEach((a) => a.pause())
          const accent = document.createElement('i')
          accent.style.color = 'var(--color-accent)'
          document.body.append(accent)
          const wanted = getComputedStyle(accent).color
          accent.remove()
          return pulses.map((a) => {
            const light = () => Number(getComputedStyle(a.effect.target, '::after').opacity)
            const { delay, duration } = a.effect.getTiming()
            a.currentTime = delay + duration * 0.35
            const peak = light()
            a.currentTime = delay + duration * 0.9
            const fading = light()
            a.currentTime = delay + duration
            return { peak: peak > 0.9, fades: fading < 0.2, after: light(), accent: getComputedStyle(a.effect.target, '::after').borderTopColor === wanted }
          })
        })
        s.equal(plates, Array(3).fill({ peak: true, fades: true, after: 0, accent: true }), colorScheme)
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('each project picked runs it again, on that stack only', async () => {
    const site = await nearWork(open)
    try {
      const s = soft()
      await showStack(site.page, 1)
      await eventually(count(site.page), 9, SETTLED)
      await eventually(count(site.page), 0, SETTLED)
      const panels = async () => [...new Set((await running(site.page)).map((a) => a.panel))]
      await site.page.locator('#wk-t1').click()
      s.equal(await panels(), ['wk-p1'], 'after picking the second project')
      s.equal((await running(site.page)).length, 12, 'four layers: open, label and pulse each')
      await site.page.locator('#wk-t2').click()
      s.equal(await panels(), ['wk-p2'], 'picking another one halfway')
      await site.page.keyboard.press('ArrowDown')
      s.equal(await panels(), ['wk-p3'], 'with the arrow keys')
      await site.page.keyboard.press('ArrowUp')
      await site.page.keyboard.press('ArrowUp')
      s.equal(await panels(), ['wk-p1'], 'back to one that had already played')
      await eventually(count(site.page), 0, SETTLED)
      await site.page.locator('#wk-t1').click()
      s.equal(await running(site.page), [], 'picking the project that is already open')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('a project picked while the stack is still out of view waits until it is seen', async () => {
    const site = await nearWork(open, { viewport: VIEWPORTS.phone })
    try {
      const s = soft()
      // A real click would scroll to the tab, and on a phone that can bring the stack into view.
      await site.page.evaluate(() => document.getElementById('wk-t1').click())
      await site.page.waitForTimeout(100)
      s.equal((await stack(site.page)).entrance, 'closed', 'still waiting')
      s.equal(await running(site.page), [], 'nothing runs out of view')
      await showStack(site.page, 1)
      s.equal(await eventually(async () => (await stack(site.page)).entrance, 'play', SETTLED), 'play', 'once in view')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('a stack already on screen when the scripts arrive stays open and only pulses', async () => {
    const site = await open()
    try {
      const s = soft()
      let release
      const held = new Promise((resolve) => (release = resolve))
      await site.page.route('**/_nuxt/**/*.js', async (route) => {
        await held
        await route.continue()
      })
      await site.page.goto(base, { waitUntil: 'commit' })
      await parsed(site.page)
      await site.page.evaluate(() => document.querySelector('.wk-stage').scrollIntoView({ block: 'center', behavior: 'instant' }))
      release()
      s.equal(await eventually(async () => (await stack(site.page)).entrance, 'pulse', SETTLED), 'pulse', 'entrance')
      s.equal(await shape(site.page), OPEN, 'it did not close')
      s.equal([...new Set((await running(site.page)).map((a) => a.name))], ['pulse'], 'what runs')
      await eventually(count(site.page), 0, SETTLED)
      await site.page.locator('#wk-t1').click()
      s.equal([...new Set((await running(site.page)).map((a) => a.name))].sort(), ['label', 'open', 'pulse'], 'a project picked after that opens too')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('opening the page at /#work never closes a stack in front of the visitor', async () => {
    const s = soft()
    for (const viewport of [VIEWPORTS.desktop, VIEWPORTS.phone]) {
      // Every frame: is any of the stack on screen, and are its plates together?
      const record = () => {
        window.__frames = []
        const look = () => {
          const stage = document.querySelector('.wk-stage')
          if (stage) {
            const box = stage.getBoundingClientRect()
            const top = [...stage.querySelectorAll('.plate')].at(-1)
            const collapsed = new DOMMatrix(getComputedStyle(top).transform).m43 < 60
            window.__frames.push({ seen: box.top < innerHeight && box.bottom > 0, collapsed })
          }
          requestAnimationFrame(look)
        }
        requestAnimationFrame(look)
      }
      const site = await open({ viewport, initScripts: [{ fn: record }] })
      try {
        await site.goto('/#work')
        await eventually(async () => ['play', 'pulse'].includes((await stack(site.page)).entrance), true, SETTLED)
        await eventually(count(site.page), 0, SETTLED)
        const snapped = await site.page.evaluate(() => window.__frames.filter((now, i, all) => i > 0 && now.seen && now.collapsed && all[i - 1].seen && !all[i - 1].collapsed).length)
        s.equal(snapped, 0, `${viewport.name}: times it snapped shut on screen`)
        // On a phone the anchor leaves most of the stack below the fold, still waiting: scroll on to it.
        await showStack(site.page, 1)
        await eventually(async () => ['play', 'pulse'].includes((await stack(site.page)).entrance), true, SETTLED)
        await eventually(count(site.page), 0, SETTLED)
        s.equal((await stack(site.page)).depths[0], 0, `${viewport.name}: bottom plate`)
        s.equal((await stack(site.page)).labels, [1], `${viewport.name}: labels once it has settled`)
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('with reduced motion, without JavaScript and in print the stack is open and still', async () => {
    const s = soft()
    for (const [who, options] of [
      ['reduced motion', { reducedMotion: 'reduce' }],
      ['no JavaScript', { javaScriptEnabled: false }],
    ]) {
      const site = await open(options)
      try {
        await site.goto('/')
        if (who === 'reduced motion') {
          await showStack(site.page, -0.2)
          await site.page.waitForTimeout(600)
          s.equal(await shape(site.page), OPEN, `${who}: while out of view`)
        }
        await site.page.evaluate(() => document.querySelector('.wk-stage').scrollIntoView({ block: 'center', behavior: 'instant' }))
        await site.page.waitForTimeout(400)
        s.equal(await shape(site.page), OPEN, who)
        s.equal(await running(site.page), [], `${who}: animations`)
        if (who === 'reduced motion') {
          await site.page.locator('#wk-t1').click()
          s.equal((await running(site.page)).length, 0, `${who}: animations after picking a project`)
        }
      } finally {
        await site.close()
      }
    }
    const site = await nearWork(open)
    try {
      await site.page.emulateMedia({ media: 'print' })
      s.equal(await shape(site.page), OPEN, 'print, before the stack was ever seen')
    } finally {
      await site.close()
    }
    s.done()
  })

  await t.check('with forced colors, which would turn the pulse into a solid block, there is no pulse', async () => {
    const site = await nearWork(open)
    try {
      await site.page.emulateMedia({ forcedColors: 'active' })
      await showStack(site.page, 1)
      await eventually(async () => (await stack(site.page)).entrance, 'play', SETTLED)
      const overlays = await site.page.evaluate(() => [...document.querySelectorAll('.wk-panel[data-active] .plate i')].map((el) => getComputedStyle(el, '::after').display))
      assertEqual(overlays, ['none', 'none', 'none'], 'the pulse layer')
    } finally {
      await site.close()
    }
  })

  await t.check('the closing is one graphite field, edge to edge, with the whole question on it', async () => {
    const s = soft()
    for (const colorScheme of ['light', 'dark']) {
      for (const viewport of [{ width: 320, height: 568 }, VIEWPORTS.phone, VIEWPORTS.tablet, VIEWPORTS.desktop, VIEWPORTS.wide]) {
        const site = await plain({ viewport, colorScheme, reducedMotion: 'reduce' })
        try {
          await site.goto('/')
          const found = await site.page.evaluate(() => {
            const section = document.getElementById('contact')
            const q = section.querySelector('.big')
            const box = section.getBoundingClientRect()
            const footer = document.querySelector('footer')
            const probe = document.createElement('i')
            probe.style.cssText = 'color: var(--color-accent); background: var(--color-field)'
            document.body.append(probe)
            const { color: accent, backgroundColor: field } = getComputedStyle(probe)
            probe.remove()
            // Measured on the text itself: a box grows with a word that does not fit, the page column does not.
            const column = section.querySelector('.site-container')
            const limit = column.getBoundingClientRect().right - parseFloat(getComputedStyle(column).paddingRight)
            const past = (line) => {
              const range = document.createRange()
              range.selectNodeContents(line)
              return range.getBoundingClientRect().right > limit + 1
            }
            return {
              wide: box.left === 0 && Math.abs(box.width - document.documentElement.clientWidth) < 1,
              field: getComputedStyle(section).backgroundColor === field && getComputedStyle(footer).backgroundColor === field,
              joined: Math.abs(box.bottom - footer.getBoundingClientRect().top) < 1,
              text: q.textContent,
              mark: q.querySelector('.mark').textContent === '?' && getComputedStyle(q.querySelector('.mark')).color === accent,
              cut: [...q.querySelectorAll('.line')].some(past),
              giant: parseFloat(getComputedStyle(q).fontSize) >= 52,
            }
          })
          s.equal(found, { wide: true, field: true, joined: true, text: 'Have something to build?', mark: true, cut: false, giant: true }, `${viewport.width}×${viewport.height} ${colorScheme}`)
        } finally {
          await site.close()
        }
      }
    }
    s.done()
  })

  await t.check('on the field every text has AA contrast, at rest and under the pointer, and focus rings take the accent, in every palette', async () => {
    const s = soft()
    for (const [colorScheme, palette] of ['light', 'dark'].flatMap((scheme) => ['coral', 'aurora', 'lima'].map((name) => [scheme, name]))) {
      const site = await plain({ colorScheme, reducedMotion: 'reduce' })
      try {
        await site.goto('/')
        await site.page.evaluate((name) => (document.documentElement.dataset.palette = name), palette)
        await site.page.locator('#contact').scrollIntoViewIfNeeded()
        // Past the button's color transition, or the old palette is what gets measured.
        await site.page.waitForTimeout(250)
        const ratios = () =>
          site.page.evaluate(() => {
            const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
            const luminance = (color) => {
              pen.clearRect(0, 0, 1, 1)
              pen.fillStyle = color
              pen.fillRect(0, 0, 1, 1)
              const [r, g, b] = [...pen.getImageData(0, 0, 1, 1).data].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
              return 0.2126 * r + 0.7152 * g + 0.0722 * b
            }
            const contrast = (a, b) => {
              const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
              return (high + 0.05) / (low + 0.05)
            }
            const field = getComputedStyle(document.getElementById('contact')).backgroundColor
            const texts = [...document.querySelectorAll('#contact :is(h2, .line, .mail, .socials a, .socials small)')].map((el) => contrast(getComputedStyle(el).color, field))
            const button = getComputedStyle(document.querySelector('#contact .actions a'))
            return {
              text: Math.min(...texts),
              label: contrast(button.color, button.backgroundColor),
              button: contrast(button.backgroundColor, field),
            }
          })
        const check = (found, state) => {
          s.ok(found.text >= 4.5 && found.label >= 4.5 && found.button >= 3, `${palette} ${colorScheme}, ${state}: ${JSON.stringify(found)}`)
        }
        check(await ratios(), 'at rest')
        await site.page.locator('#contact .actions a').hover()
        await site.page.waitForTimeout(250)
        check(await ratios(), 'hovering the button')
        const rings = await site.page.evaluate(() => {
          const accent = document.createElement('i')
          accent.style.color = 'var(--color-accent)'
          document.body.append(accent)
          const wanted = getComputedStyle(accent).color
          accent.remove()
          // The WhatsApp button belongs to the sentence, which this plain section does not show.
          return [...document.querySelectorAll('#contact a:not(.wa)')].map((el) => {
            el.focus({ focusVisible: true })
            const style = getComputedStyle(el)
            return style.outlineStyle !== 'none' && style.outlineColor === wanted
          })
        })
        s.equal(rings, Array(8).fill(true), `${palette} ${colorScheme}: focus rings`)
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('the question waits out of view, then rises line by line, once', async () => {
    const s = soft()
    for (const viewport of [VIEWPORTS.desktop, VIEWPORTS.phone]) {
      const site = await plain({ viewport })
      try {
        await site.goto('/')
        s.equal(await eventually(() => question(site.page), WAITING, SETTLED), WAITING, `${viewport.name}: out of view`)
        await showQuestion(site.page, 0.2)
        await site.page.waitForTimeout(200)
        s.equal((await question(site.page)).rise, 'waiting', `${viewport.name}: with a fifth of it in view`)

        await showQuestion(site.page, 1)
        await eventually(async () => (await question(site.page)).rise, 'play', SETTLED)
        const animations = await rising(site.page)
        s.equal(animations.map((a) => a.delay), [0, 120], `${viewport.name}: the second line follows`)
        s.equal([...new Set(animations.flatMap((a) => a.properties))].sort(), ['transform'], `${viewport.name}: animated properties`)

        await eventually(async () => (await rising(site.page)).length, 0, SETTLED)
        s.equal((await question(site.page)).lines, SHOWN, `${viewport.name}: once done`)
        await showQuestion(site.page, -0.2)
        await site.page.waitForTimeout(200)
        await showQuestion(site.page, 1)
        await site.page.waitForTimeout(200)
        s.equal(await rising(site.page), [], `${viewport.name}: coming back does not play it again`)
        s.equal((await question(site.page)).lines, SHOWN, `${viewport.name}: coming back`)
        s.equal(site.problems, [], `${viewport.name}: console problems`)
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('however the visitor gets there, it rises with the page already still, and in view', async () => {
    const s = soft()
    // At the frame the rise starts: how long the page had been still, and how much of the question showed.
    const record = () => {
      let y = 0
      let moved = 0
      const look = (now) => {
        if (scrollY !== y) moved = now
        y = scrollY
        const q = document.querySelector('#contact .big')
        if (q?.dataset.rise === 'play' && !window.__rise) {
          const box = q.getBoundingClientRect()
          window.__rise = { still: now - moved, seen: (Math.min(box.bottom, innerHeight) - Math.max(box.top, 0)) / box.height }
        }
        requestAnimationFrame(look)
      }
      requestAnimationFrame(look)
    }
    for (const [who, path, travel] of [
      ['a click in the nav', '/', (page) => page.click('nav[aria-label="Primary"] a[href$="#contact"]')],
      ['opening /#contact', '/#contact', () => {}],
      [
        'a slow scroll with pauses too short to stop',
        '/',
        async (page) => {
          // From just above, in small steps, well past the point where half of it shows.
          await showQuestion(page, -0.2)
          for (let i = 0; i < 40; i++) {
            await page.evaluate(() => window.scrollBy({ top: 12, behavior: 'instant' }))
            await page.waitForTimeout(40)
          }
        },
      ],
    ]) {
      const site = await plain({ initScripts: [{ fn: record }] })
      try {
        await site.goto(path)
        await travel(site.page)
        const rise = await eventually(() => site.page.evaluate(() => Boolean(window.__rise)), true, SETTLED)
        s.ok(rise, `${who}: it never rose`)
        const found = await site.page.evaluate(() => window.__rise)
        s.ok(found && found.still >= 100 && found.seen >= 0.45, `${who}: ${JSON.stringify(found)}`)
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('a question already on screen when the scripts arrive is never hidden', async () => {
    const site = await plain()
    try {
      const s = soft()
      let release
      const held = new Promise((resolve) => (release = resolve))
      await site.page.route('**/_nuxt/**/*.js', async (route) => {
        await held
        await route.continue()
      })
      await site.page.goto(base, { waitUntil: 'commit' })
      await parsed(site.page)
      await showQuestion(site.page, 1)
      release()
      await site.page.waitForLoadState('networkidle')
      await site.page.waitForTimeout(800)
      s.equal(await question(site.page), { rise: null, lines: SHOWN }, 'once the scripts have run')
      await showQuestion(site.page, -0.2)
      await site.page.waitForTimeout(200)
      s.equal(await question(site.page), { rise: null, lines: SHOWN }, 'scrolled away afterwards')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('with reduced motion, without JavaScript and in print the question is there and still', async () => {
    const s = soft()
    for (const [who, options] of [
      ['reduced motion', { reducedMotion: 'reduce' }],
      ['no JavaScript', { javaScriptEnabled: false }],
    ]) {
      const site = await plain(options)
      try {
        await site.goto('/')
        await site.page.waitForTimeout(600)
        s.equal((await question(site.page)).lines, SHOWN, `${who}: while out of view`)
        await showQuestion(site.page, 1)
        await site.page.waitForTimeout(100)
        s.equal((await question(site.page)).lines, SHOWN, `${who}: in view`)
        s.equal(await rising(site.page), [], `${who}: animations`)
      } finally {
        await site.close()
      }
    }
    const site = await plain()
    try {
      await site.goto('/')
      await eventually(() => question(site.page), WAITING, SETTLED)
      await site.page.emulateMedia({ media: 'print' })
      s.equal((await question(site.page)).lines, SHOWN, 'print, before the question was ever seen')
    } finally {
      await site.close()
    }
    s.done()
  })
})
