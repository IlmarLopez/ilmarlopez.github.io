// AC-138 to AC-142 (spec 002, PR G): the three sets of accent colors and the circle a new theme or set opens in.
// The colors are written here, not imported, so a change in tokens.css has to be made twice on purpose.
import AxeBuilder from '@axe-core/playwright'
import { eventually, main, VIEWPORTS } from './lib/browser.mjs'
import { assertEqual, assertOk, soft } from './lib/check.mjs'

// [light, dark]
const ACCENT = {
  coral: ['oklch(66% 0.19 33)', 'oklch(70% 0.18 35)'],
  aurora: ['oklch(55.5% 0.21 295)', 'oklch(74% 0.15 295)'],
  lima: ['oklch(62% 0.17 136)', 'oklch(84% 0.19 126)'],
}
const NAMES = Object.keys(ACCENT)
const SCHEMES = ['light', 'dark']
const dot = (name) => `.palette-switch [data-option="${name}"]`

const save = ({ palette }) => {
  if (palette === 'THROW') {
    Storage.prototype.getItem = () => {
      throw new Error('blocked')
    }
  } else if (palette && !sessionStorage.getItem('seeded')) {
    // Once: a reload must show what the page saved, not what the test put there.
    sessionStorage.setItem('seeded', '1')
    localStorage.setItem('palette', palette)
  }
}
const saved = (palette) => ({ fn: save, arg: { palette } })

/** <html> at the instant the parser inserts the stylesheet: what the first paint will use. */
const atStylesheet = {
  fn: () => {
    window.__paletteAtStylesheet = 'not seen'
    new MutationObserver((records, observer) => {
      if (!records.some((record) => [...record.addedNodes].some((node) => node.nodeName === 'LINK' && node.rel === 'stylesheet'))) return
      window.__paletteAtStylesheet = document.documentElement.getAttribute('data-palette')
      observer.disconnect()
    }).observe(document, { childList: true, subtree: true })
  },
}

const watchTransitions = {
  fn: () => {
    window.__transitions = 0
    const original = document.startViewTransition?.bind(document)
    if (!original) return
    document.startViewTransition = (callback) => {
      window.__transitions += 1
      return original(callback)
    }
  },
}

const noTransitions = { fn: () => Object.defineProperty(document, 'startViewTransition', { value: undefined, configurable: true }) }

const capable = {
  fn: () => {
    for (const [name, value] of [['hardwareConcurrency', 8], ['deviceMemory', 8], ['connection', { saveData: false }]]) {
      Object.defineProperty(Navigator.prototype, name, { configurable: true, get: () => value })
    }
  },
}

/** Each color as the screen gets it, [r, g, b]. A token name (--x) is resolved on <html> first. */
const rgb = (page, colors) =>
  page.evaluate((colors) => {
    const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const probe = document.body.appendChild(document.createElement('i'))
    // With reduced motion base.css gives every element a tiny transition, which would read the previous color.
    probe.style.transition = 'none'
    const out = colors.map((color) => {
      probe.style.color = color.startsWith('--') ? `var(${color})` : color
      pen.fillStyle = getComputedStyle(probe).color
      pen.fillRect(0, 0, 1, 1)
      return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3)
    })
    probe.remove()
    return out
  }, colors)

const near = (a, b) => a.every((value, i) => Math.abs(value - b[i]) <= 2)

const luminance = (color) => {
  const [r, g, b] = color.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05)

const state = (page) =>
  page.evaluate(() => ({
    attribute: document.documentElement.getAttribute('data-palette'),
    stored: (() => {
      try {
        return localStorage.getItem('palette')
      } catch {
        return 'blocked'
      }
    })(),
    pressed: [...document.querySelectorAll('.palette-switch [aria-pressed="true"]')].map((el) => el.dataset.option).join(),
    ringed: [...document.querySelectorAll('.palette-switch button')].filter((el) => getComputedStyle(el, '::before').outlineStyle !== 'none').map((el) => el.dataset.option).join(),
  }))
const chosen = (name) => ({ attribute: name === 'coral' ? null : name, stored: name, pressed: name, ringed: name })

/** The animation that draws the circle, if one is running: where it starts and how far it goes. */
const circle = (page) =>
  page.evaluate(() => {
    const running = document.getAnimations().find((a) => a.effect.pseudoElement === '::view-transition-new(root)')
    if (!running) return null
    const [from, to] = running.effect.getKeyframes().map((frame) => frame.clipPath?.match(/circle\(([\d.]+)px at ([\d.]+)px ([\d.]+)px\)/)?.slice(1).map(Number))
    return { name: running.animationName, ms: running.effect.getTiming().duration, from, to }
  })

const transitions = (page) => page.evaluate(() => window.__transitions)

await main('palette', async (t, { open }) => {
  for (const palette of [null, 'coral', 'aurora', 'lima', 'blue', 'THROW']) {
    await t.check(`AC-138 saved ${palette ?? 'nothing'}: the colors are in place before the first paint`, async () => {
      const site = await open({ initScripts: [saved(palette), atStylesheet] })
      try {
        await site.goto('/')
        const shown = ['aurora', 'lima'].includes(palette) ? palette : null
        const [accent, wanted] = await rgb(site.page, ['--color-accent', ACCENT[shown ?? 'coral'][0]])
        const s = soft()
        s.equal(await site.page.evaluate(() => window.__paletteAtStylesheet), shown, 'data-palette when the stylesheet is inserted')
        s.ok(near(accent, wanted), `--color-accent: expected rgb(${wanted}), received rgb(${accent})`)
        s.equal((await state(site.page)).pressed, shown ?? 'coral', 'the pressed dot once hydrated')
        s.equal(site.problems, [], 'console problems')
        s.done()
      } finally {
        await site.close()
      }
    })
  }

  await t.check('AC-138 a picked set is saved, survives a reload and another page, and coral can be picked back', async () => {
    const site = await open()
    try {
      await site.goto('/')
      assertEqual(await state(site.page), { attribute: null, stored: null, pressed: 'coral', ringed: 'coral' }, 'at first')
      for (const name of ['aurora', 'lima', 'coral', 'lima']) {
        await site.page.click(dot(name))
        assertEqual(await eventually(() => state(site.page), chosen(name)), chosen(name), `after picking ${name}`)
      }
      await site.page.reload({ waitUntil: 'networkidle' })
      assertEqual(await state(site.page), chosen('lima'), 'after a reload')
      await site.goto('/versions')
      assertEqual(await state(site.page), chosen('lima'), 'on /versions')
      assertEqual(site.problems, [], 'console problems')
    } finally {
      await site.close()
    }
  })

  for (const name of NAMES) {
    for (const [index, scheme] of SCHEMES.entries()) {
      await t.check(`AC-139 ${name} ${scheme}: the colors are the chosen ones and they have contrast`, async () => {
        const site = await open({ colorScheme: scheme, reducedMotion: 'reduce', initScripts: [saved(name)] })
        try {
          await site.goto('/')
          const [accent, wanted, ink, focus, paper, field] = await rgb(site.page, ['--color-accent', ACCENT[name][index], '--color-accent-ink', '--color-focus', '--color-paper', '--color-field'])
          const s = soft()
          s.ok(near(accent, wanted), `--color-accent: expected rgb(${wanted}), received rgb(${accent})`)
          for (const [what, a, b, least] of [
            ['accent on paper', accent, paper, 3],
            ['text on the accent', ink, accent, 4.5],
            ['focus ring on paper', focus, paper, 3],
            ['accent on the graphite field', accent, field, 3],
          ]) s.ok(ratio(a, b) >= least, `${what}: ${ratio(a, b).toFixed(2)}, at least ${least}`)
          s.done()
        } finally {
          await site.close()
        }
      })

      // Coral is what verify:a11y audits.
      if (name === 'coral') continue
      await t.check(`AC-139 ${name} ${scheme}: axe finds nothing serious on / and /versions`, async () => {
        const site = await open({ colorScheme: scheme, reducedMotion: 'reduce', initScripts: [saved(name)] })
        try {
          const lines = []
          for (const route of ['/', '/versions']) {
            await site.goto(route)
            const { violations } = await new AxeBuilder({ page: site.page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
            for (const violation of violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''))) {
              lines.push(`${route} ${violation.id}: ${violation.nodes.length} node(s), first ${violation.nodes[0]?.target.join(' ')}`)
            }
          }
          assertOk(lines.length === 0, lines.join('\n'))
        } finally {
          await site.close()
        }
      })
    }
  }

  for (const [what, selector] of [['a color dot', dot('lima')], ['the theme switch', '.theme-switch']]) {
    await t.check(`AC-140 a click on ${what} opens the change in a circle from it, to the far corner`, async () => {
      const site = await open({ initScripts: [watchTransitions] })
      try {
        await site.goto('/')
        const box = await site.page.locator(selector).boundingBox()
        const x = box.x + box.width / 2
        const y = box.y + box.height / 2
        await site.page.mouse.click(x, y)
        await site.page.waitForFunction(() => document.getAnimations().some((a) => a.effect.pseudoElement === '::view-transition-new(root)'))
        const found = await circle(site.page)
        const s = soft()
        s.equal([found.name, found.ms, found.from?.[0]], ['color-in', 500, 0], 'animation, milliseconds, first radius')
        s.ok(Math.hypot(found.from[1] - x, found.from[2] - y) < 1 && Math.hypot(found.to[1] - x, found.to[2] - y) < 1, `centre: expected ${x},${y}, received ${found.from.slice(1)} and ${found.to.slice(1)}`)
        const far = Math.hypot(Math.max(x, 1280 - x), Math.max(y, 800 - y))
        s.ok(Math.abs(found.to[0] - far) < 20, `last radius: expected about ${far.toFixed(0)}, received ${found.to[0]}`)
        await site.page.waitForTimeout(700)
        s.equal(await site.page.evaluate(() => document.documentElement.classList.contains('color-change')), false, 'the color-change class is left on <html>')
        s.equal(await transitions(site.page), 1, 'view transitions started')
        s.equal(site.problems, [], 'console problems')
        s.done()
      } finally {
        await site.close()
      }
    })
  }

  await t.check('AC-140 with the keyboard, with reduced motion and on the chosen dot nothing animates', async () => {
    for (const [mode, options, act, expected] of [
      ['keyboard', {}, async (page) => (await page.focus(dot('lima')), page.keyboard.press('Enter')), 'lima'],
      ['reduced motion', { reducedMotion: 'reduce' }, (page) => page.click(dot('lima')), 'lima'],
      ['the dot already chosen', {}, (page) => page.click(dot('coral')), null],
    ]) {
      const site = await open({ ...options, initScripts: [watchTransitions] })
      try {
        await site.goto('/')
        await act(site.page)
        const found = [await site.page.evaluate(() => document.documentElement.getAttribute('data-palette')), await transitions(site.page)]
        assertEqual(found, [expected, 0], `${mode}: data-palette at once, and view transitions started`)
      } finally {
        await site.close()
      }
    }
    const site = await open({ initScripts: [watchTransitions] })
    try {
      await site.goto('/')
      await site.page.focus('.theme-switch')
      await site.page.keyboard.press('Space')
      const found = [await site.page.evaluate(() => document.documentElement.getAttribute('data-theme')), await transitions(site.page)]
      assertEqual(found, ['dark', 0], 'theme switch with the keyboard: data-theme at once, and view transitions started')
    } finally {
      await site.close()
    }
  })

  await t.check('AC-140 a click made while the circle is open is not lost, and without View Transitions picking works', async () => {
    const site = await open()
    try {
      await site.goto('/')
      const at = async (name) => {
        const box = await site.page.locator(dot(name)).boundingBox()
        return [box.x + box.width / 2, box.y + box.height / 2]
      }
      const [lima, aurora] = [await at('lima'), await at('aurora')]
      await site.page.mouse.click(...lima)
      await site.page.waitForFunction(() => document.getAnimations().some((a) => a.effect.pseudoElement?.startsWith('::view-transition')))
      await site.page.mouse.click(...aurora)
      assertEqual(await eventually(() => state(site.page), chosen('aurora')), chosen('aurora'), 'after the second click')

      // A link, too: the nav must not feel dead while the colors open.
      const link = await site.page.locator('.site-nav a[href="/#tools"]').boundingBox()
      await site.page.mouse.click(...lima)
      await site.page.waitForFunction(() => document.getAnimations().some((a) => a.effect.pseudoElement?.startsWith('::view-transition')))
      await site.page.mouse.click(link.x + link.width / 2, link.y + link.height / 2)
      assertEqual(await eventually(() => site.page.evaluate(() => location.hash), '#tools'), '#tools', 'after a click on a nav link')
      assertEqual(site.problems, [], 'console problems')
    } finally {
      await site.close()
    }
    const without = await open({ initScripts: [noTransitions] })
    try {
      await without.goto('/')
      await without.page.click(dot('lima'))
      assertEqual(await state(without.page), chosen('lima'), 'without startViewTransition')
      assertEqual(without.problems, [], 'console problems')
    } finally {
      await without.close()
    }
  })

  await t.check('AC-140 a change of page after a change of colors keeps its own transition', async () => {
    const site = await open()
    try {
      await site.goto('/')
      await site.page.click(dot('lima'))
      await site.page.waitForTimeout(700)
      await site.page.locator('footer a[href="/versions"]').click()
      await site.page.waitForFunction(() => document.getAnimations().some((a) => a.effect.pseudoElement === '::view-transition-new(root)'))
      assertEqual((await circle(site.page)).name, 'page-in', 'animation of the new page')
    } finally {
      await site.close()
    }
  })

  await t.check('AC-141 without JavaScript the dots are not offered and the page is coral', async () => {
    const site = await open({ javaScriptEnabled: false })
    try {
      await site.goto('/')
      const shown = await site.page.evaluate(() => Boolean(document.querySelector('.palette-switch')?.offsetParent))
      const [accent, coral] = await rgb(site.page, ['--color-accent', ACCENT.coral[0]])
      assertEqual([shown, near(accent, coral)], [false, true], 'dots shown, and the accent is coral')
    } finally {
      await site.close()
    }
  })

  await t.check('AC-142 the lines of the hero take the new color without the pointer moving', async () => {
    const site = await open({ initScripts: [capable] })
    try {
      await site.goto('/')
      await site.page.waitForTimeout(800)
      // Pixels of the canvas that lean red (coral) and that lean green (lima).
      const tinted = () =>
        site.page.evaluate(() => {
          const canvas = document.querySelector('.scene canvas')
          const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
          const found = { red: 0, green: 0 }
          for (let i = 0; i < data.length; i += 4) {
            const [r, g, b, alpha] = data.subarray(i, i + 4)
            if (alpha < 40) continue
            if (r > g + 60 && r > b + 60) found.red += 1
            if (g > r + 30 && g > b + 60) found.green += 1
          }
          return found
        })
      await site.page.mouse.move(1150, 130, { steps: 5 })
      await site.page.waitForTimeout(800)
      const before = await tinted()
      await site.page.focus(dot('lima'))
      await site.page.keyboard.press('Enter')
      await site.page.waitForTimeout(500)
      const after = await tinted()
      const s = soft()
      s.ok(before.red > 50 && before.green === 0, `coral before: ${JSON.stringify(before)}`)
      s.ok(after.green > 50 && after.red === 0, `lima after: ${JSON.stringify(after)}`)
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('AC-142 from 320 px the name, the dots and the switch fit in one row, with targets of 24 px', async () => {
    for (const width of [320, 360, VIEWPORTS.tablet.width, VIEWPORTS.desktop.width]) {
      const site = await open({ viewport: { width, height: 800 } })
      try {
        await site.goto('/')
        const found = await site.page.evaluate(() => {
          const boxes = [...document.querySelectorAll('.site-nav a, .site-nav button')].filter((el) => el.offsetParent).map((el) => el.getBoundingClientRect())
          const overlaps = boxes.some((a, i) => boxes.slice(i + 1).some((b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom && b.top < a.bottom))
          const dots = [...document.querySelectorAll('.palette-switch button')].map((el) => el.getBoundingClientRect())
          return {
            overlaps,
            outside: boxes.filter((box) => box.left < 0 || box.right > document.documentElement.clientWidth).length,
            small: dots.filter((box) => box.width < 24 || box.height < 24).length,
            dots: dots.length,
          }
        })
        assertEqual(found, { overlaps: false, outside: 0, small: 0, dots: 3 }, `at ${width} px`)
      } finally {
        await site.close()
      }
    }
  })

  await t.check('AC-142 with forced colors the dots, which would all look alike, are not there', async () => {
    const site = await open()
    try {
      await site.page.emulateMedia({ forcedColors: 'active' })
      await site.goto('/')
      assertEqual(await site.page.evaluate(() => Boolean(document.querySelector('.palette-switch')?.offsetParent)), false, 'dots shown')
    } finally {
      await site.close()
    }
  })
})
