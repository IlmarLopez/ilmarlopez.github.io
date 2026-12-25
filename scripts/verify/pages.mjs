// AC-133 to AC-137: /versions, the 404 page and the change from one route to another.
import fs from 'node:fs'
import path from 'node:path'
import { eventually, main } from './lib/browser.mjs'
import { assertEqual, soft } from './lib/check.mjs'
import { DIST } from './lib/serve.mjs'
import { setKey } from './lib/web3forms.mjs'

const UNKNOWN = ['/nope', '/a/b/c', '/versions/nope']
const WIDTHS = [320, 360, 768, 1280, 1920]

/** What sticks out of the screen. The page clips sideways overflow, so a scroll width would never show it. */
const outside = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('header a, header button, main :is(h1, h2, p, a, img, .sheet, .layer), footer :is(a, small)')]
      .map((el) => ({ el, box: el.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 1 && (box.left < -0.5 || box.right > document.documentElement.clientWidth + 0.5))
      .map(({ el, box }) => `${el.tagName.toLowerCase()}.${el.classList[0] ?? ''} ${Math.round(box.left)}..${Math.round(box.right)}`),
  )
const running = (page, selector) => page.evaluate((sel) => document.getAnimations().filter((a) => a.effect.target?.closest(sel) && a.playState === 'running').length, selector)
/** The 404's own 404 is the only line a clean unknown address may log. */
const noise = (problems) => problems.filter((line) => !line.includes('status of 404'))

/** How far each plate of /versions is from lying flat: 0 is flat. */
const tilts = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.entry .plate')].map((plate) => {
      const m = new DOMMatrix(getComputedStyle(plate).transform)
      return Math.round((Math.abs(m.m13) + Math.abs(m.m23) + Math.abs(m.m43) / 100) * 100) / 100
    }),
  )
const centre = (page, index) =>
  page.evaluate((i) => document.querySelectorAll('.entry .plate')[i].scrollIntoView({ block: 'center', behavior: 'instant' }), index)

/** Where each plane of the 404 stack stands, back to front. */
const planes = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.stack .layer')].map((layer) => {
      const m = new DOMMatrix(getComputedStyle(layer).transform)
      return [Math.round(m.m41), Math.round(m.m42)]
    }),
  )

await main('pages', async (t, { base, open }) => {
  await t.check('/versions answers at that very address, with no redirect', async () => {
    const response = await fetch(new URL('versions', base), { redirect: 'manual' })
    assertEqual(response.status, 200, 'status of /versions')
    // The local server would serve either layout: a static host redirects the folder one to /versions/.
    if (!process.env.VERIFY_BASE) assertEqual([fs.existsSync(path.join(DIST, 'versions.html')), fs.existsSync(path.join(DIST, 'versions/index.html'))], [true, false], 'versions.html and no versions/index.html')
  })

  await t.check('/versions lists both versions, newest first, without JavaScript', async () => {
    const site = await open({ javaScriptEnabled: false })
    try {
      await site.goto('/versions')
      const found = await site.page.evaluate(() => ({
        h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()),
        entries: [...document.querySelectorAll('main li')].map((li) => ({
          name: li.querySelector('h2').textContent.trim(),
          lines: [...li.querySelectorAll('p')].map((p) => p.textContent.trim().replace(/\s+/g, ' ')),
          link: li.querySelector('a').getAttribute('href'),
          underlined: getComputedStyle(li.querySelector('a')).backgroundSize,
          alt: li.querySelector('img').alt,
        })),
      }))
      assertEqual(found, {
        h1: ['Versions.'],
        entries: [
          { name: 'Version 2', lines: ['Current · December 2026', 'Nuxt 4 · Tailwind CSS 4 · TypeScript', 'You are here'], link: '/', underlined: '100% 2px', alt: 'Home page of version 2 of this portfolio, light theme.' },
          { name: 'Version 1', lines: ['Archived', 'Nuxt 3 · Tailwind CSS 3', 'Visit v1.ilmarlopez.com'], link: 'https://v1.ilmarlopez.com', underlined: '100% 2px', alt: 'Home page of version 1 of this portfolio, light theme.' },
        ],
      }, 'the page')
      const images = []
      for (let i = 0; i < 2; i++) {
        const image = site.page.locator('main li img').nth(i)
        await image.scrollIntoViewIfNeeded()
        await eventually(() => image.evaluate((img) => img.complete && img.naturalWidth > 0), true, { timeout: 8000 })
        const source = await image.evaluate((img) => img.currentSrc)
        const response = await fetch(source)
        images.push([response.status, response.headers.get('content-type')])
      }
      assertEqual(images, [[200, 'image/webp'], [200, 'image/webp']], 'the captures')
    } finally {
      await site.close()
    }
  })

  await t.check('/versions and the 404 page fit every width, in both themes', async () => {
    const s = soft()
    for (const width of WIDTHS) {
      for (const colorScheme of ['light', 'dark']) {
        // Reduced motion: the layout as it rests, with no plate mid-turn.
        const site = await open({ viewport: { width, height: 800 }, colorScheme, reducedMotion: 'reduce' })
        try {
          for (const route of ['/versions', '/nope']) {
            await site.goto(route)
            s.equal(await outside(site.page), [], `${route} at ${width} ${colorScheme}: off the screen`)
          }
        } finally {
          await site.close()
        }
      }
    }
    s.done()
  })

  await t.check('each plate comes up from depth and lies flat once it is in the middle of the screen', async () => {
    const site = await open({ viewport: { width: 1280, height: 800 } })
    try {
      await site.goto('/versions')
      const s = soft()
      const atTop = await tilts(site.page)
      s.ok(atTop[1] > 0.3, `the second plate is not tilted before it is reached: ${atTop[1]}`)
      for (const index of [0, 1]) {
        await centre(site.page, index)
        const flat = await eventually(async () => (await tilts(site.page))[index], 0)
        s.equal(flat, 0, `plate ${index} in the middle of the screen`)
      }
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('with reduced motion the plates and the stack stand still', async () => {
    const site = await open({ reducedMotion: 'reduce' })
    try {
      await site.goto('/versions')
      assertEqual(await tilts(site.page), [0, 0], 'plates')
      await site.goto('/nope')
      const before = await planes(site.page)
      await site.page.mouse.move(1200, 100)
      await site.page.waitForTimeout(300)
      assertEqual(await planes(site.page), before, 'the stack after moving the pointer')
      assertEqual(await running(site.page, '.stack'), 0, 'animations on the stack')
    } finally {
      await site.close()
    }
  })

  await t.check('an unknown address answers 404 with its own page, noindex and a way home', async () => {
    const s = soft()
    for (const route of UNKNOWN) {
      const site = await open()
      try {
        const response = await site.goto(route)
        const found = await site.page.evaluate(() => ({
          h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()),
          spoken: document.querySelector('main .visually-hidden')?.textContent,
          title: document.title,
          robots: [...document.querySelectorAll('meta[name=robots]')].map((m) => m.content),
          canonical: document.querySelectorAll('link[rel=canonical]').length,
          home: document.querySelector('main a')?.getAttribute('href'),
          nav: [...document.querySelectorAll('nav[aria-label=Primary] a')].map((a) => a.getAttribute('href')),
          decoration: document.querySelector('.stack')?.getAttribute('aria-hidden'),
        }))
        s.equal(response.status(), 404, `${route}: status`)
        // Asked of the file too: a crawler that runs no script has to read it.
        s.ok((await response.text()).includes('<meta name="robots" content="noindex">'), `${route}: the served HTML has no noindex`)
        s.equal(found, { h1: ['There’s no page here.'], spoken: 'Error 404', title: 'Page not found, Ilmar Lopez', robots: ['noindex'], canonical: 0, home: '/', nav: ['/#experience', '/#work', '/#tools', '/#contact'], decoration: 'true' }, `${route}: the page`)
        const scheme = () => site.page.evaluate(() => getComputedStyle(document.body).backgroundColor)
        const light = await scheme()
        await site.page.locator('.theme-switch').click()
        s.ok((await eventually(async () => (await scheme()) !== light, true)) === true, `${route}: the theme switch does nothing`)
        s.equal(noise(site.problems), [], `${route}: console`)
        await site.page.getByRole('link', { name: 'Back home' }).click()
        await site.page.waitForURL(base)
        s.equal(await site.page.locator('#journey').count(), 1, `${route}: Back home reaches the home`)
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('the 404 stack opens once, then leans after a mouse and not after a finger', async () => {
    const s = soft()
    const site = await open()
    try {
      await site.goto('/nope')
      await eventually(() => running(site.page, '.stack'), 0, { timeout: 4000 })
      await site.page.mouse.move(640, 400)
      await site.page.waitForTimeout(400)
      const rest = await planes(site.page)
      s.equal(rest.length, 5, 'planes')
      s.ok(rest[0][0] > rest[1][0] && rest[0][1] < rest[1][1] && rest[4][0] === 0 && rest[4][1] === 0, `not a stack standing up and to the right: ${JSON.stringify(rest)}`)
      await site.page.mouse.move(1270, 790)
      await site.page.waitForTimeout(400)
      const leaned = await planes(site.page)
      s.ok(Math.abs(leaned[0][0] - rest[0][0]) > 10, `the deepest plane did not lean: ${JSON.stringify([rest[0], leaned[0]])}`)
      s.equal(leaned[4], [0, 0], 'the front one stays')
    } finally {
      await site.close()
    }
    const phone = await open({ viewport: { width: 390, height: 800 }, touch: true })
    try {
      await phone.goto('/nope')
      await eventually(() => running(phone.page, '.stack'), 0, { timeout: 4000 })
      const rest = await planes(phone.page)
      await phone.page.touchscreen.tap(380, 700)
      await phone.page.waitForTimeout(400)
      s.equal(await planes(phone.page), rest, 'after a tap')
    } finally {
      await phone.close()
    }
    s.done()
  })

  await t.check('between home and /versions the document stays, the nav holds and the home comes back to life', async () => {
    const count = () => {
      window.__changes = []
      const start = document.startViewTransition?.bind(document)
      // The callback runs right after the old page is captured, so this is what was captured.
      if (start)
        document.startViewTransition = (update) =>
          start(() => {
            window.__changes.push(getComputedStyle(document.querySelector('header')).viewTransitionName)
            return update()
          })
    }
    const site = await open({ initScripts: [{ fn: count }] })
    try {
      const s = soft()
      // The closing question is what shows without a key.
      await setKey(site.page, base, '')
      await site.goto('/')
      await site.page.evaluate(() => (window.__same = true))
      const changes = () => site.page.evaluate(() => window.__changes)
      const data = (selector, key) => site.page.evaluate(([sel, k]) => document.querySelector(sel)?.dataset[k] ?? null, [selector, key])
      const show = (selector) => site.page.evaluate((sel) => document.querySelector(sel).scrollIntoView({ behavior: 'instant', block: 'center' }), selector)
      const progress = () => site.page.evaluate(() => Number(document.getElementById('journey').style.getPropertyValue('--p')))

      // A theme change is a view transition too, and must not be taken for a change of page.
      await site.page.locator('.theme-switch').click()
      await site.page.waitForTimeout(500)
      s.equal(await changes(), ['none'], 'the nav during a theme change')

      for (const round of [1, 2]) {
        await site.page.locator('footer a', { hasText: 'All versions' }).click()
        await site.page.waitForURL(new URL('versions', base).href)
        await eventually(() => site.page.title(), 'Versions, Ilmar Lopez')
        s.equal(await site.page.title(), 'Versions, Ilmar Lopez', `${round}: title on /versions`)
        await eventually(async () => (await changes()).length, round * 2)
        await site.page.getByRole('link', { name: 'You are here' }).click()
        await site.page.waitForURL(base)
        await site.page.locator('#journey').waitFor()
        await eventually(() => site.page.title(), 'Ilmar Lopez, Senior Software Engineer')
        s.equal(await site.page.title(), 'Ilmar Lopez, Senior Software Engineer', `${round}: title back home`)
        await site.page.waitForTimeout(800)
        s.ok(await site.page.evaluate(() => window.__same === true), `${round}: the page was reloaded`)
        await site.page.mouse.wheel(0, 900)
        s.ok((await eventually(async () => (await progress()) > 0.05, true, { timeout: 4000 })) === true, `${round}: the camera does not fly`)
        await show('.wk-stage')
        s.ok((await eventually(async () => ['play', 'pulse'].includes(await data('[data-entrance]', 'entrance')), true, { timeout: 4000 })) === true, `${round}: the Work stack does not open`)
        await site.page.locator('#wk-t1').click()
        s.equal(await eventually(() => site.page.locator('#wk-t1').getAttribute('aria-selected'), 'true'), 'true', `${round}: the Work tabs`)
        await show('#contact .big')
        s.equal(await eventually(() => data('#contact .big', 'rise'), 'play', { timeout: 4000 }), 'play', `${round}: the closing question`)
        await site.page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
        await site.page.waitForTimeout(300)
      }
      s.equal(await changes(), ['none', 'site-nav', 'site-nav', 'site-nav', 'site-nav'], 'the nav during each change of page')
      s.equal(await site.page.evaluate(() => document.documentElement.classList.contains('page-change')), false, 'the mark is taken off afterwards')
      s.equal(site.problems, [], 'console')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('with reduced motion a change of page has no transition', async () => {
    const count = () => {
      window.__changes = 0
      const start = document.startViewTransition?.bind(document)
      if (start) document.startViewTransition = (update) => (window.__changes++, start(update))
    }
    const site = await open({ reducedMotion: 'reduce', initScripts: [{ fn: count }] })
    try {
      await site.goto('/')
      await site.page.locator('footer a', { hasText: 'All versions' }).click()
      await site.page.waitForURL(new URL('versions', base).href)
      await site.page.locator('.entry').first().waitFor()
      assertEqual(await site.page.evaluate(() => window.__changes), 0, 'view transitions')
    } finally {
      await site.close()
    }
  })
})
