// AC-116 to AC-118 (spec 002): the three moments of the home page. The first one is the year behind the cards of
// the flight: hidden at rest, one at a time, and only where there is a flight and room for it.
import { main, VIEWPORTS } from './lib/browser.mjs'
import { assertEqual, soft } from './lib/check.mjs'
import { STOPS, flyTo } from './lib/journey.mjs'

/** Not the year the site was built in: the year of the running role must come from the visitor's clock. */
const TODAY = '2027-03-10T12:00:00'
/** The year at each stop: Now, Stori, Home & Media, California Web, UTT. */
const YEARS = [[], ['2027'], ['2021'], ['2017'], []]
/** 48rem is 768px: one pixel less and a tall screen has no year. A wide one needs 64rem, to have a margin for it. */
const TOO_NARROW = { width: 767, height: 1024 }
const WIDE_WITH_NO_MARGIN = { width: 1023, height: 700 }
/** Laptops, the narrowest and the shortest wide screens with a year, a tablet and a tall monitor. */
const WITH_YEAR = [VIEWPORTS.tablet, VIEWPORTS.desktop, VIEWPORTS.wide, { width: 1024, height: 768 }, { width: 1280, height: 620 }, { width: 1080, height: 1920 }]

/** The years that can be seen right now. */
const seen = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.years > i')]
      .filter((el) => el.checkVisibility() && Number(getComputedStyle(el).opacity) > 0)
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

  await t.check('the card in front never covers the year, which stays inside the viewport and clear of the ruler', async () => {
    const s = soft()
    for (const viewport of WITH_YEAR) {
      const site = await home(open, { viewport })
      try {
        for (const [i, p] of STOPS.entries()) {
          if (!YEARS[i].length) continue
          await flyTo(site.page, p)
          const found = await site.page.evaluate((front) => {
            const year = [...document.querySelectorAll('.years > i')].find((el) => getComputedStyle(el).opacity === '1')
            const box = year.getBoundingClientRect()
            const card = document.querySelectorAll('.card')[front].getBoundingClientRect()
            const view = document.querySelector('.years').getBoundingClientRect()
            return {
              uncovered: box.right <= card.left || box.left >= card.right || box.bottom <= card.top || box.top >= card.bottom,
              inside: box.left >= view.left && box.right <= view.right && box.top >= view.top,
              clear: box.bottom <= document.querySelector('.depth').getBoundingClientRect().top,
            }
          }, i - 1)
          s.equal(found, { uncovered: true, inside: true, clear: true }, `${viewport.width}×${viewport.height} at ${p}`)
        }
      } finally {
        await site.close()
      }
    }
    s.done()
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
    ['a wide window under 64rem', { viewport: WIDE_WITH_NO_MARGIN }],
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
