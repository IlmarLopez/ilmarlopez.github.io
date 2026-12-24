// AC-116 to AC-118 (spec 002): the three moments of the home page. The first one is the year behind the cards of
// the flight: hidden at rest, one at a time, and only where there is a flight and room for it.
import { eventually, main, VIEWPORTS } from './lib/browser.mjs'
import { assertEqual, soft } from './lib/check.mjs'
import { STOPS, flyTo } from './lib/journey.mjs'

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

await main('wow', async (t, { open }) => {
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
})
