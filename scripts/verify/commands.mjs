// AC-143 to AC-148 (spec 002, PR H): the command palette (RF-13), the hint for it in the footer and the skip link.
import AxeBuilder from '@axe-core/playwright'
import { eventually, main, VIEWPORTS } from './lib/browser.mjs'
import { assertEqual, assertOk, soft } from './lib/check.mjs'

const ROUTES = ['/', '/versions', '/404.html']
const PLACEHOLDER = 'Type a command'
const EMAIL = 'me@ilmarlopez.com'
const LABELS = [
  'Top', 'Experience', 'Work', 'Tools', 'Contact', 'All versions',
  'Say hi', 'View CV', 'Copy email', 'Toggle theme', 'Coral accent', 'Aurora accent', 'Lima accent',
  'GitHub', 'LinkedIn', 'WhatsApp', 'DEV', 'CodePen', 'Version 1, archived',
]
const EXTERNAL = {
  GitHub: 'https://github.com/IlmarLopez',
  LinkedIn: 'https://www.linkedin.com/in/ilmarlopez',
  DEV: 'https://dev.to/ilmarlopez',
  CodePen: 'https://codepen.io/ilmarlopez',
  WhatsApp: 'https://wa.me/526647291355',
  'Version 1, archived': 'https://v1.ilmarlopez.com/',
}

const state = (page) =>
  page.evaluate(() => {
    const dialog = document.querySelector('.cmdk')
    const input = dialog?.querySelector('input')
    const selected = dialog?.querySelector('[role="option"][aria-selected="true"]')
    return {
      open: Boolean(dialog?.open),
      options: [...(dialog?.querySelectorAll('[role="option"]') ?? [])].map((el) => el.firstChild.textContent.trim()),
      selected: selected?.firstChild.textContent.trim() ?? null,
      pointsAtSelected: (input?.getAttribute('aria-activedescendant') ?? null) === (selected?.id ?? null),
      expanded: input?.getAttribute('aria-expanded') ?? null,
      focusInSearch: document.activeElement === input,
      note: dialog?.querySelector('[role="status"]')?.textContent.trim() ?? null,
    }
  })

async function openPalette(page, keys = 'Meta+k') {
  await page.keyboard.press(keys)
  await page.waitForSelector('.cmdk[open]')
}

/** Types the command's full name, checks it is the first match and runs it with Enter. */
async function run(page, label) {
  await openPalette(page)
  await page.keyboard.type(label)
  await eventually(() => state(page).then((s) => s.selected), label)
  assertEqual((await state(page)).selected, label, `the first match for "${label}"`)
  await page.keyboard.press('Enter')
  await page.waitForSelector('.cmdk:not([open])', { state: 'attached' }).catch(() => {})
}

/** Records the link a command follows, without leaving the site. Only for links that leave it. */
const catchLinks = (page) =>
  page.evaluate(() => {
    window.__followed = null
    document.addEventListener('click', (event) => {
      const link = event.target.closest?.('a[href]')
      if (!link) return
      window.__followed = { href: link.href, target: link.target, rel: link.rel }
      event.preventDefault()
    })
  })

const where = (page, id) =>
  page.evaluate((id) => {
    const section = document.getElementById(id)
    return {
      path: location.pathname,
      hash: location.hash,
      // The section's top is under the sticky nav, within the scroll padding.
      there: Boolean(section) && Math.abs(section.getBoundingClientRect().top) < 130,
      marked: document.querySelector('.site-nav [aria-current="location"]')?.textContent ?? null,
    }
  }, id)

/** Notes the arrival mark of the nav (M-20) when it is put on: it is gone a moment later, and may be on a new page. */
const recordArrivals = {
  fn: () => {
    new MutationObserver((records) => {
      for (const { target } of records) {
        if (target.hasAttribute?.('data-arrived')) sessionStorage.setItem('arrived', target.closest('section').id)
      }
    }).observe(document, { subtree: true, attributeFilter: ['data-arrived'] })
  },
}

const settled = (read, expected) => eventually(read, expected, { timeout: 5000 })

await main('commands', async (t, { open }) => {
  for (const route of ROUTES) {
    await t.check(`AC-143 ${route}: ⌘K and Ctrl+K open and close it, Esc closes, and the focus goes back`, async () => {
      const site = await open()
      try {
        await site.goto(route)
        const s = soft()
        for (const keys of ['Meta+k', 'Control+k']) {
          await site.page.focus('.theme-switch')
          await openPalette(site.page, keys)
          s.equal((await state(site.page)).focusInSearch, true, `${keys}: the search has the focus`)
          await site.page.keyboard.press(keys)
          s.equal(await eventually(() => state(site.page).then((v) => v.open), false), false, `${keys} again closes it`)
          await openPalette(site.page, keys)
          await site.page.keyboard.press('Escape')
          s.equal(await eventually(() => state(site.page).then((v) => v.open), false), false, 'Esc closes it')
          s.equal(await site.page.evaluate(() => document.activeElement?.className.includes('theme-switch')), true, 'the focus is back on the switch')
        }
        await openPalette(site.page)
        await site.page.mouse.click(20, 700)
        s.equal(await eventually(() => state(site.page).then((v) => v.open), false), false, 'a click outside closes it')
        for (const keys of ['Meta+Shift+k', 'Alt+Control+k', 'k']) await site.page.keyboard.press(keys)
        await site.page.waitForTimeout(200)
        s.equal((await state(site.page)).open, false, 'other combinations open nothing')
        s.equal(site.problems, [], 'console problems')
        s.done()
      } finally {
        await site.close()
      }
    })
  }

  await t.check('AC-143 over "Say hi" the shortcut is left to the text field', async () => {
    const site = await open()
    try {
      await site.goto('/')
      await openPalette(site.page)
      await site.page.keyboard.type('say hi')
      await site.page.keyboard.press('Enter')
      await site.page.waitForSelector('#say-hi[open]')
      await site.page.evaluate(() => addEventListener('keydown', (e) => e.key === 'k' && (window.__prevented = e.defaultPrevented)))
      await site.page.keyboard.press('Control+k')
      await site.page.waitForTimeout(300)
      assertEqual([(await state(site.page)).open, await site.page.evaluate(() => window.__prevented)], [false, false], 'palette open, and default prevented')
    } finally {
      await site.close()
    }
  })

  await t.check('AC-144 it lists every command, filters by name or other words, and the arrows go round', async () => {
    const site = await open()
    try {
      await site.goto('/')
      await openPalette(site.page)
      const s = soft()
      let found = await state(site.page)
      s.equal(found.options, LABELS, 'commands')
      s.equal([found.selected, found.pointsAtSelected, found.expanded], ['Top', true, 'true'], 'selected, pointed at, expanded')
      await site.page.keyboard.press('ArrowUp')
      found = await state(site.page)
      s.equal([found.selected, found.pointsAtSelected], ['Version 1, archived', true], 'up from the first goes to the last')
      const inView = await eventually(() => site.page.evaluate(() => {
        const list = document.querySelector('.cmdk [role="listbox"]').getBoundingClientRect()
        const item = document.querySelector('.cmdk [aria-selected="true"]').getBoundingClientRect()
        return item.top >= list.top - 1 && item.bottom <= list.bottom + 1
      }), true)
      s.equal(inView, true, 'the selected command is in view')
      await site.page.keyboard.press('ArrowDown')
      s.equal((await state(site.page)).selected, 'Top', 'down from the last goes to the first')
      for (const [query, options] of [
        ['resume', ['View CV']],
        ['dark', ['Toggle theme']],
        ['color lima', ['Lima accent']],
        ['links dev', ['DEV']],
        ['CONTACT', ['Contact', 'Say hi']],
      ]) {
        await site.page.fill('.cmdk input', query)
        s.equal((await state(site.page)).options, options, `matches for "${query}"`)
      }
      await site.page.fill('.cmdk input', 'zzz')
      found = await state(site.page)
      s.equal([found.options, found.note, found.expanded], [[], 'No commands match “zzz”.', 'false'], 'no matches: options, note, expanded')
      await site.page.keyboard.press('Enter')
      s.equal((await state(site.page)).open, true, 'Enter with no match does nothing')
      await site.page.keyboard.press('Escape')
      await openPalette(site.page)
      found = await state(site.page)
      s.equal([found.options.length, found.selected, found.note], [LABELS.length, 'Top', ''], 'opened again: all commands, the first one, no note')
      s.equal(site.problems, [], 'console problems')
      s.done()
    } finally {
      await site.close()
    }
  })

  for (const [label, id, hash] of [['Experience', 'journey', '#experience'], ['Work', 'work', '#work'], ['Tools', 'tools', '#tools'], ['Contact', 'contact', '#contact']]) {
    for (const route of ['/', '/versions']) {
      await t.check(`AC-144 "${label}" from ${route} goes there, like the nav link`, async () => {
        const site = await open({ initScripts: [recordArrivals] })
        try {
          await site.goto(route)
          await run(site.page, label)
          const read = () => where(site.page, id)
          if (label === 'Experience') {
            // The camera stops with the first role in front, some way down the runway.
            const found = await settled(() => read().then((v) => [v.path, v.hash, v.marked]), ['/', hash, label])
            assertEqual(found, ['/', hash, label], 'path, hash and marked link')
            const front = await settled(() => site.page.evaluate(() => [...document.querySelectorAll('.plane')].findIndex((p) => p.style.getPropertyValue('--z').startsWith('0') && p.style.getPropertyValue('--o') === '1.000')), 1)
            assertEqual(front, 1, 'the plane in front')
          } else {
            const expected = { path: '/', hash, there: true, marked: label }
            assertEqual(await settled(read, expected), expected, 'where the page is')
            // The arrival mark of the nav (M-20): what tells a command that used the link from one that only moved.
            const arrived = () => site.page.evaluate(() => sessionStorage.getItem('arrived'))
            assertEqual(await settled(arrived, id), id, 'the section marked as arrived at')
          }
          assertEqual((await state(site.page)).open, false, 'the palette is closed')
        } finally {
          await site.close()
        }
      })
    }
  }

  await t.check('AC-144 "Top" goes to the top, and "All versions" to /versions', async () => {
    const site = await open()
    try {
      await site.goto('/')
      await site.page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
      await run(site.page, 'Top')
      assertEqual(await settled(() => site.page.evaluate(() => Math.round(scrollY)), 0), 0, 'scrollY after "Top"')
      await run(site.page, 'All versions')
      assertEqual(await settled(() => site.page.evaluate(() => location.pathname), '/versions'), '/versions', 'path after "All versions"')
      await run(site.page, 'Top')
      assertEqual(await settled(() => site.page.evaluate(() => [location.pathname, Math.round(scrollY)]), ['/', 0]), ['/', 0], 'path and scrollY after "Top" from /versions')
      // Leaving /versions cuts off a capture or its payload that was still on its way: not a problem of the page.
      assertEqual(site.problems.filter((line) => !/^request failed: .*(\/_ipx\/|\/_payload\.json)/.test(line)), [], 'console problems')
    } finally {
      await site.close()
    }
  })

  for (const route of ['/', '/versions']) {
    await t.check(`AC-144 "Say hi" from ${route} opens the dialog`, async () => {
      const site = await open()
      try {
        await site.goto(route)
        await run(site.page, 'Say hi')
        await site.page.waitForSelector('#say-hi[open]', { timeout: 5000 })
        assertEqual([(await state(site.page)).open, await site.page.evaluate(() => location.pathname)], [false, route], 'palette open, and path')
        assertEqual(site.problems, [], 'console problems')
      } finally {
        await site.close()
      }
    })
  }

  await t.check('AC-144 "View CV" opens the PDF in a new tab, and the links go where the page\'s links go', async () => {
    const site = await open()
    try {
      await site.goto('/')
      await catchLinks(site.page)
      const s = soft()
      await run(site.page, 'View CV')
      s.equal(await site.page.evaluate(() => window.__followed), { href: new URL('/files/Ilmar-Lopez-CV.pdf', site.page.url()).href, target: '_blank', rel: 'noopener' }, 'View CV')
      for (const [label, href] of Object.entries(EXTERNAL)) {
        await run(site.page, label)
        const found = await site.page.evaluate(() => window.__followed)
        s.equal([found?.href, found?.target], [href, ''], label)
      }
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('AC-144 "Copy email" copies the address and says so, and gives the address when it cannot', async () => {
    const site = await open()
    try {
      await site.goto('/')
      await site.page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
      await openPalette(site.page)
      await site.page.keyboard.type('copy email')
      await site.page.keyboard.press('Enter')
      const s = soft()
      s.equal(await eventually(() => state(site.page).then((v) => v.note), 'Email copied.'), 'Email copied.', 'note')
      s.equal(await site.page.evaluate(() => navigator.clipboard.readText()), EMAIL, 'clipboard')
      s.equal((await state(site.page)).open, true, 'it stays open')
      await site.page.evaluate(() => {
        navigator.clipboard.writeText = () => Promise.reject(new Error('blocked'))
      })
      await site.page.keyboard.press('Enter')
      const failed = `Could not copy. The address is ${EMAIL}.`
      s.equal(await eventually(() => state(site.page).then((v) => v.note), failed), failed, 'note when blocked')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('AC-144 theme and colors change at once, and a click works like Enter', async () => {
    const site = await open()
    try {
      await site.goto('/')
      await site.page.evaluate(() => {
        window.__transitions = 0
        const original = document.startViewTransition.bind(document)
        document.startViewTransition = (callback) => ((window.__transitions += 1), original(callback))
      })
      const look = () => site.page.evaluate(() => [document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-palette')])
      const s = soft()
      await run(site.page, 'Toggle theme')
      s.equal(await look(), ['dark', null], 'after Toggle theme')
      await run(site.page, 'Lima accent')
      s.equal(await look(), ['dark', 'lima'], 'after Lima accent')
      await run(site.page, 'Coral accent')
      s.equal(await look(), ['dark', null], 'after Coral accent')
      await openPalette(site.page)
      await site.page.locator('.cmdk [role="option"]', { hasText: 'Aurora accent' }).hover()
      s.equal((await state(site.page)).selected, 'Aurora accent', 'the pointer selects')
      await site.page.locator('.cmdk [role="option"]', { hasText: 'Aurora accent' }).click()
      s.equal(await look(), ['dark', 'aurora'], 'after a click on Aurora accent')
      s.equal((await state(site.page)).open, false, 'closed after the click')
      s.equal(await site.page.evaluate(() => window.__transitions), 0, 'view transitions started')
      s.equal(site.problems, [], 'console problems')
      s.done()
    } finally {
      await site.close()
    }
  })

  for (const scheme of ['light', 'dark']) {
    await t.check(`AC-145 ${scheme}: axe finds nothing serious, with matches and without`, async () => {
      const site = await open({ colorScheme: scheme })
      try {
        await site.goto('/versions')
        await openPalette(site.page)
        const lines = []
        for (const query of ['', 'zzz']) {
          await site.page.fill('.cmdk input', query)
          const { violations } = await new AxeBuilder({ page: site.page }).include('.cmdk').analyze()
          lines.push(...violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? '')).map((v) => `"${query}" ${v.id}: ${v.nodes[0]?.target.join(' ')}`))
        }
        assertOk(lines.length === 0, lines.join('\n'))
      } finally {
        await site.close()
      }
    })
  }

  await t.check('AC-146 the code is not requested until the first shortcut, and nothing in the palette animates', async () => {
    const site = await open()
    try {
      const scripts = []
      site.page.on('response', (response) => {
        if (/\.js$/.test(new URL(response.url()).pathname)) scripts.push(response.text().catch(() => ''))
      })
      await site.goto('/')
      await site.page.waitForTimeout(800)
      const requested = async () => (await Promise.all(scripts)).some((code) => code.includes(PLACEHOLDER))
      const s = soft()
      s.equal(await requested(), false, 'requested before the shortcut')
      await openPalette(site.page)
      s.equal(await requested(), true, 'requested after it')
      s.equal(await site.page.evaluate(() => document.querySelector('.cmdk').getAnimations({ subtree: true }).length), 0, 'animations in the palette')
      s.done()
    } finally {
      await site.close()
    }
  })

  for (const [system, keys] of [['MacIntel', '⌘K'], ['Win32', 'Ctrl K']]) {
    await t.check(`AC-147 on ${system} the footer offers "${keys}", and clicking it opens the palette`, async () => {
      const site = await open({ initScripts: [{ fn: (platform) => Object.defineProperty(Navigator.prototype, 'platform', { configurable: true, get: () => platform }), arg: system }] })
      try {
        await site.goto('/')
        const hint = site.page.locator('footer .commands button')
        const s = soft()
        s.equal([await hint.isVisible(), await eventually(() => hint.locator('kbd').textContent(), keys)], [true, keys], 'shown, and the keys')
        await hint.click()
        await site.page.waitForSelector('.cmdk[open]')
        await site.page.keyboard.press('Escape')
        s.equal(await eventually(() => site.page.evaluate(() => Boolean(document.activeElement?.closest('footer .commands'))), true), true, 'the focus is back on the hint')
        s.done()
      } finally {
        await site.close()
      }
    })
  }

  for (const [system, keys] of [['MacIntel', '⌘K'], ['Win32', 'Ctrl K']]) {
    await t.check(`AC-147 on ${system} the nav has a "${keys}" key on every page, which opens the palette`, async () => {
      const site = await open({ initScripts: [{ fn: (platform) => Object.defineProperty(Navigator.prototype, 'platform', { configurable: true, get: () => platform }), arg: system }] })
      try {
        const s = soft()
        for (const route of ROUTES) {
          await site.goto(route)
          const key = site.page.locator('.site-nav .nav-commands button')
          s.equal([await key.isVisible(), await eventually(() => key.locator('kbd').textContent(), keys), await key.getAttribute('title')], [true, keys, 'Commands'], `${route}: shown, the keys and the tooltip`)
          await key.click()
          await site.page.waitForSelector('.cmdk[open]')
          await site.page.keyboard.press('Escape')
          s.equal(await eventually(() => site.page.evaluate(() => Boolean(document.activeElement?.closest('.nav-commands'))), true), true, `${route}: the focus is back on the key`)
        }
        s.done()
      } finally {
        await site.close()
      }
    })
  }

  await t.check('AC-147 the key in the nav keeps its width, and fits beside the rest from 640 px', async () => {
    const found = {}
    for (const [width, system] of [[640, 'Win32'], [961, 'Win32'], [1280, 'Win32'], [1280, 'MacIntel'], [639, 'Win32']]) {
      const site = await open({ viewport: { width, height: 800 }, initScripts: [{ fn: (platform) => Object.defineProperty(Navigator.prototype, 'platform', { configurable: true, get: () => platform }), arg: system }] })
      try {
        await site.goto('/')
        found[`${width} ${system}`] = await site.page.evaluate(() => {
          const boxes = [...document.querySelectorAll('.site-nav a, .site-nav button')].filter((el) => el.offsetParent).map((el) => el.getBoundingClientRect())
          const key = document.querySelector('.nav-commands button').getBoundingClientRect()
          return {
            overlaps: boxes.some((a, i) => boxes.slice(i + 1).some((b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom && b.top < a.bottom)),
            outside: boxes.some((box) => box.left < 0 || box.right > document.documentElement.clientWidth),
            width: Math.round(key.width),
            // Among the links: after the last one shown, before the color dots.
            order: key.width === 0 || (() => {
              const link = [...document.querySelectorAll('.site-nav li a')].filter((el) => el.offsetParent).at(-1)?.getBoundingClientRect()
              const dots = document.querySelector('.site-nav .nav-commands + li').getBoundingClientRect()
              return (!link || link.right < key.left) && key.right < dots.left
            })(),
            start: Math.round(key.left),
          }
        })
      } finally {
        await site.close()
      }
    }
    assertEqual(found['1280 Win32'].start, found['1280 MacIntel'].start, 'the bar does not move with the name of the keys')
    for (const each of Object.values(found)) delete each.start
    const fits = { overlaps: false, outside: false, width: 88, order: true }
    assertEqual(found, { '640 Win32': fits, '961 Win32': fits, '1280 Win32': fits, '1280 MacIntel': fits, '639 Win32': { ...fits, width: 0 } }, 'by width and system')
  })

  await t.check('AC-147 on a touch screen and without JavaScript neither the footer nor the nav offers the shortcut', async () => {
    for (const options of [{ viewport: VIEWPORTS.phone, touch: true }, { viewport: VIEWPORTS.tablet, touch: true }, { javaScriptEnabled: false }]) {
      const site = await open(options)
      try {
        await site.goto('/')
        assertEqual([await site.page.locator('footer .commands').isVisible(), await site.page.locator('.nav-commands').isVisible()], [false, false], `footer, nav: ${JSON.stringify(options)}`)
      } finally {
        await site.close()
      }
    }
  })

  for (const [route, options] of [...ROUTES.map((route) => [route, {}]), ['/', { javaScriptEnabled: false }]]) {
    await t.check(`AC-148 ${route}${options.javaScriptEnabled === false ? ' without JavaScript' : ''}: the first Tab shows "Skip to content", which moves to the content`, async () => {
      const site = await open(options)
      try {
        await site.goto(route)
        const shown = () =>
          site.page.evaluate(() => {
            const link = document.querySelector('.skip-link')
            const box = link.getBoundingClientRect()
            const atCentre = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
            return { focused: document.activeElement === link, inView: box.top >= 0 && box.bottom <= innerHeight, onTop: atCentre === link }
          })
        const s = soft()
        s.equal((await shown()).inView, false, 'out of sight before')
        await site.page.keyboard.press('Tab')
        s.equal(await shown(), { focused: true, inView: true, onTop: true }, 'after the first Tab')
        await site.page.keyboard.press('Enter')
        s.equal(await eventually(() => site.page.evaluate(() => document.activeElement?.id), 'main'), 'main', 'the focus moves to the content')
        await site.page.keyboard.press('Tab')
        s.equal(await site.page.evaluate(() => Boolean(document.activeElement?.closest('main'))), true, 'the next Tab stop is in the content')
        s.done()
      } finally {
        await site.close()
      }
    })
  }
})
