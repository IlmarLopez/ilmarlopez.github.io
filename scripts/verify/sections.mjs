// The home after the journey (T-26 to T-32): About, Work, Tools, Contact and the footer.
// AC-02 (plain list without JS), RF-05, RF-07, RF-08, RF-09 and RF-11.
import fs from 'node:fs'
import { main, VIEWPORTS } from './lib/browser.mjs'
import { assertEqual, soft } from './lib/check.mjs'

const PROJECTS = [
  { name: 'FormsNexus', stack: 'In design', layers: ['Form endpoint', 'Delivery', 'Your inbox'], repos: [] },
  { name: 'Self-hosted analytics on AWS', stack: 'Go, AWS CDK', layers: ['AWS', 'CDK stack in Go', 'Umami Analytics'], repos: ['https://github.com/IlmarLopez/umami-cloud-go'] },
  { name: 'This portfolio', stack: 'Nuxt, Tailwind, CSS motion', layers: ['Nuxt, prerendered', 'Tailwind CSS', 'CSS motion'], repos: ['https://github.com/IlmarLopez/ilmarlopez.github.io'] },
]

const PATH = [
  ['A request comes in', 'APIs', 'API Gateway, REST'],
  ['The work happens', 'Compute', 'Lambda, ECS'],
  ['Longer processes', 'Workflows', 'Step Functions, EventBridge'],
  ['What stays', 'Data', 'DynamoDB, database design'],
]
const PRACTICE = 'In Go and Python, keeping business logic apart from AWS, with unit tests, observability and metrics. Infrastructure as code with AWS CDK.'
const FRONTEND = ['TypeScript', 'Vue', 'Nuxt', 'Tailwind CSS']

const SOCIALS = ['https://github.com/IlmarLopez', 'https://www.linkedin.com/in/ilmarlopez', 'https://dev.to/ilmarlopez', 'https://codepen.io/ilmarlopez']

/** What the spec fixes about each project; the sentence under it is checked on its own. */
const core = (list) => list.map(({ name, layers, links }) => ({ name, layers, links }))
const EXPECTED_PROJECTS = PROJECTS.map(({ name, layers, repos }) => ({ name, layers, links: repos }))

/** The widths of AC-28: the phones that cut the labels (B9), the two-column threshold and the wide screens. */
const STACK_WIDTHS = [320, 344, 390, 414, 600, 768, 961, 1000, 1100, 1280, 1440, 1920]

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Which tab is selected, which panels the visitor can see, and where the focus is. */
const readInspector = (page) =>
  page.evaluate(() => {
    const tabs = [...document.querySelectorAll('[role="tab"]')]
    const shown = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'
    return {
      selected: tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'),
      tabindex: tabs.map((tab) => tab.tabIndex),
      shownPanels: [...document.querySelectorAll('[role="tabpanel"]')].map((panel, i) => (shown(panel) ? i : -1)).filter((i) => i >= 0),
      focused: document.activeElement?.id || null,
    }
  })

/** The four project panels as the page shows them, whether or not the tab list exists. */
const readProjects = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('[role="tabpanel"]')].map((panel) => ({
      name: panel.querySelector('h3')?.textContent?.trim(),
      layers: [...panel.querySelectorAll('.tag')].map((tag) => tag.textContent?.trim()),
      links: [...panel.querySelectorAll('.links a')].map((a) => a.getAttribute('href')),
      sentence: panel.querySelector('.links')?.textContent?.replace(/\s+/g, ' ').trim(),
    })),
  )

await main('sections', async (t, { open, base }) => {
  await t.check('the sections come after the journey, in order, and the nav anchors land on them', async () => {
    const site = await open({ viewport: VIEWPORTS.desktop })
    try {
      await site.goto('/')
      const found = await site.page.evaluate(() => ({
        order: [...document.querySelectorAll('main > section')].map((s) => s.id),
        headings: [...document.querySelectorAll('main > section:not(#journey) > div > h2')].map((h) => [h.id, h.textContent?.trim()]),
        h1: document.querySelectorAll('h1').length,
        navTargets: [...document.querySelectorAll('header nav a[href^="/#"]')].map((a) => [a.getAttribute('href'), Boolean(document.getElementById(a.getAttribute('href').slice(2)))]),
        footerAfterMain: document.querySelector('main')?.nextElementSibling?.tagName,
      }))
      const s = soft()
      s.equal(found.order, ['journey', 'about', 'work', 'tools', 'contact'], 'sections of <main>, in order')
      s.equal(found.headings, [['about-h', 'About.'], ['work-h', 'Selected work.'], ['tools-h', 'Tools.'], ['contact-h', 'Contact.']], 'one h2 per section, with its id')
      s.equal(found.h1, 1, 'h1 count')
      s.equal(found.navTargets, [['/#experience', true], ['/#work', true], ['/#tools', true], ['/#contact', true]], 'every nav anchor has a target')
      s.equal(found.footerAfterMain, 'FOOTER', 'the footer follows <main>')
      s.equal(site.problems, [], 'console problems')
      s.done()
    } finally {
      await site.close()
    }
  })

  const ABOUT = [
    'I’m a Senior Software Engineer at Stori, a Mexican fintech, where I’ve worked across many teams, from the most widely used parts of the product to finance integrations and architecture. I design and build APIs and serverless services in Go and Python on AWS. Now moving toward Forward Deployed Engineering: building next to the people who use it, from the first question to production.',
    'Before Stori I was a full stack developer and technical lead building educational platforms.',
  ]

  await t.check('AC-149: About without JS has the words, the bold ones, and the plain photograph beside them', async () => {
    for (const [label, width, columns] of [['desktop', 1280, true], ['phone', 390, false], ['narrowest', 320, false]]) {
      const site = await open({ viewport: { width, height: 800 }, javaScriptEnabled: false })
      try {
        await site.goto('/')
        await site.page.locator('#about img').scrollIntoViewIfNeeded()
        await sleep(300)
        const found = await site.page.evaluate(() => {
          const about = document.getElementById('about')
          const box = (el) => el.getBoundingClientRect()
          const image = about.querySelector('img')
          return {
            heading: document.getElementById('about-h').textContent.trim(),
            paragraphs: [...about.querySelectorAll('p')].map((p) => p.textContent.trim()),
            bold: [...about.querySelectorAll('strong')].map((el) => el.textContent),
            image: [image.getAttribute('src'), image.getAttribute('width'), image.getAttribute('height'), image.getAttribute('loading'), image.complete && image.naturalWidth, getComputedStyle(image).opacity],
            alt: image.alt,
            canvas: getComputedStyle(about.querySelector('canvas')).opacity,
            button: about.querySelector('[data-portrait-toggle]').getClientRects().length,
            text: { left: box(about.querySelector('p')).left, right: box(about.querySelector('p')).right, bottom: box(about.querySelector('p:last-of-type')).bottom },
            head: box(document.getElementById('about-h')).left,
            portrait: { left: box(image).left, top: box(image).top },
            overflow: document.documentElement.scrollWidth - innerWidth,
          }
        })
        const s = soft()
        s.equal(found.heading, 'About.', `${label}: heading`)
        s.equal(found.paragraphs, ABOUT, `${label}: the two paragraphs`)
        s.equal(found.bold, ['Senior Software Engineer at Stori', 'APIs and serverless services in Go and Python on AWS'], `${label}: the bold words`)
        s.equal(found.image, ['/img/hero/me_v3-cut.webp', '800', '1000', 'lazy', 800, '1'], `${label}: the photograph`)
        s.ok(found.alt.length > 10, `${label}: the photograph has a text alternative`)
        s.equal([found.canvas, found.button], ['0', 0], `${label}: nothing drawn and no button`)
        s.equal(found.text.left, found.head, `${label}: the words start under the heading`)
        if (columns) s.ok(found.portrait.left >= found.text.right, `${label}: the portrait is beside the words`)
        else s.ok(found.portrait.top >= found.text.bottom, `${label}: the portrait is under the words`)
        s.equal(found.overflow, 0, `${label}: horizontal overflow`)
        // With scripts off the browser drops the ones it had started to preload; anything else is a problem.
        s.equal(site.problems.filter((line) => !/request failed: .*\.js$/.test(line)), [], `${label}: console problems`)
        s.done()
      } finally {
        await site.close()
      }
    }
  })

  /** The check reads the canvas back over and over, which the browser remarks on. */
  const own = (site) => site.problems.filter((line) => !line.includes('willReadFrequently'))
  /** How much of the canvas is painted, on a sparse sample. */
  const painted = (page) =>
    page.evaluate(() => {
      const c = document.querySelector('.portrait canvas')
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
      let n = 0
      for (let i = 3; i < d.length; i += 4 * 101) if (d[i] > 40) n++
      return n
    })
  /** Red minus blue around a point of the canvas: high on skin, near zero on letters written in ink. */
  const warmth = (page, x = 0.5, y = 0.45) =>
    page.evaluate(
      ([x, y]) => {
        const c = document.querySelector('.portrait canvas')
        const d = c.getContext('2d').getImageData(Math.round(c.width * x) - 20, Math.round(c.height * y) - 20, 40, 40).data
        let sum = 0
        let n = 0
        for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 20) [sum, n] = [sum + d[i] - d[i + 2], n + 1]
        return n ? Math.round(sum / n) : 0
      },
      [x, y],
    )
  const ready = (page) => page.waitForSelector('.portrait[data-ready]', { timeout: 8000 })
  /** Puts About a little under the window: near enough to be prepared, not yet seen. */
  const approach = (page) => page.evaluate(() => scrollTo({ top: scrollY + document.getElementById('about').getBoundingClientRect().top - innerHeight - 100, behavior: 'instant' }))
  const arrive = (page) => page.evaluate(() => document.getElementById('about').scrollIntoView({ behavior: 'instant' }))

  await t.check('AC-150: the portrait is written once, when it is first seen, and never blanked after', async () => {
    const site = await open({ viewport: VIEWPORTS.desktop })
    try {
      await site.goto('/')
      const s = soft()
      s.equal(await site.page.locator('.portrait[data-ready]').count(), 0, 'nothing is drawn at the top of the page')
      await approach(site.page)
      await ready(site.page)
      s.equal(await painted(site.page), 0, 'before it is seen it waits unwritten')
      await arrive(site.page)
      await sleep(350)
      const halfway = await painted(site.page)
      await site.page.waitForSelector('.portrait[data-written]', { timeout: 5000 })
      const whole = await painted(site.page)
      s.ok(halfway > 0 && halfway < whole, `written from the top down: ${halfway} on the way, ${whole} at the end`)
      await site.page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
      await sleep(300)
      await arrive(site.page)
      // Time enough to start over, if it were going to.
      await sleep(250)
      s.equal(await painted(site.page), whole, 'coming back finds it whole')
      s.equal(await site.page.locator('.portrait img').evaluate((el) => getComputedStyle(el).opacity), '0', 'the photograph gave way to the drawing')
      s.equal(own(site), [], 'console problems')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('AC-150: a portrait already on screen is shown whole, and reduced motion writes nothing', async () => {
    for (const [label, reducedMotion, place] of [['landing on About', 'no-preference', arrive], ['reduced motion', 'reduce', approach]]) {
      const site = await open({ viewport: VIEWPORTS.desktop, reducedMotion })
      try {
        await site.goto('/')
        await place(site.page)
        await ready(site.page)
        const s = soft()
        const first = await painted(site.page)
        await arrive(site.page)
        await sleep(500)
        s.ok(first > 0, `${label}: it is there as soon as it is ready (${first})`)
        s.equal(await painted(site.page), first, `${label}: nothing is added after`)
        s.done()
      } finally {
        await site.close()
      }
    }
  })

  await t.check('AC-151: a lens shows the face under the pointer, and the button shows it whole, by mouse and by key', async () => {
    const site = await open({ viewport: VIEWPORTS.desktop })
    try {
      await site.goto('/')
      await arrive(site.page)
      await ready(site.page)
      await site.page.waitForSelector('.portrait[data-written]', { timeout: 5000 })
      const s = soft()
      s.ok((await warmth(site.page)) < 15, `drawn in ink (warmth ${await warmth(site.page)})`)
      const box = await site.page.locator('.portrait .art').boundingBox()
      await site.page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.45)
      await sleep(600)
      s.ok((await warmth(site.page)) > 30, `photograph under the pointer (warmth ${await warmth(site.page)})`)
      s.ok((await warmth(site.page, 0.5, 0.75)) < 15, 'and only there')
      await site.page.mouse.move(2, 2)
      await sleep(600)
      s.ok((await warmth(site.page)) < 15, 'the lens leaves with the pointer')

      const button = site.page.locator('[data-portrait-toggle]')
      s.equal(await button.textContent(), 'Show the photo', 'label')
      await button.click()
      await sleep(900)
      s.ok((await warmth(site.page, 0.5, 0.45)) > 30 && (await warmth(site.page, 0.5, 0.6)) > 30, 'the whole face')
      s.equal(await button.textContent(), 'Show the code portrait', 'label when shown')
      await button.focus()
      await site.page.keyboard.press('Enter')
      s.ok((await warmth(site.page)) < 15, 'by key it is instant')
      s.equal(await button.textContent(), 'Show the photo', 'label again')
      s.equal(own(site), [], 'console problems')
      s.done()
    } finally {
      await site.close()
    }
  })

  /** [contrast of the border against the token behind it, how far from grey the border is (0–255)]. */
  const edge = (page, selector, behind) =>
    page.locator(selector).first().evaluate((el, behind) => {
      const context = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')
      const paint = (...colors) => {
        context.clearRect(0, 0, 1, 1)
        for (const color of colors) {
          context.fillStyle = color
          context.fillRect(0, 0, 1, 1)
        }
        return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
      }
      const probe = document.body.appendChild(Object.assign(document.createElement('i'), { style: `color: var(${behind})` }))
      const back = getComputedStyle(probe).color
      probe.remove()
      const light = (rgb) => rgb.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
      const line = paint(back, getComputedStyle(el).borderTopColor)
      const [a, b] = [light(line), light(paint(back))].sort((x, y) => y - x)
      return [(a + 0.05) / (b + 0.05), Math.max(...line) - Math.min(...line)]
    }, behind)

  await t.check('AC-171 "View CV" has an edge that can be seen and "Show the photo" takes a press 44px tall', async () => {
    for (const scheme of ['light', 'dark']) {
      const site = await open({ viewport: VIEWPORTS.phone, touch: true, colorScheme: scheme })
      try {
        await site.goto('/')
        const s = soft()
        const [ratio] = await edge(site.page, 'a.border-muted\\/65', '--color-paper')
        s.ok(ratio >= 3, `${scheme}: outlined button ${ratio.toFixed(2)}:1`)
        const button = site.page.locator('[data-portrait-toggle]')
        // The button appears once the portrait has been drawn, which starts when About is reached.
        await site.page.locator('#about .portrait').scrollIntoViewIfNeeded()
        await button.waitFor()
        await button.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
        await sleep(600)
        const reach = await button.evaluate((el) => {
          const box = el.getBoundingClientRect()
          const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
          return [-21, 21].map((dy) => document.elementFromPoint(x, y + dy) === el)
        })
        s.equal(reach, [true, true], `${scheme}: 21px above and below the words`)
        s.done()
      } finally {
        await site.close()
      }
    }
  })

  await t.check('AC-151: on a touch screen, a tap shows the whole face and another brings the code back', async () => {
    const site = await open({ viewport: VIEWPORTS.phone, touch: true })
    try {
      await site.goto('/')
      await arrive(site.page)
      await ready(site.page)
      await site.page.locator('.portrait').scrollIntoViewIfNeeded()
      await site.page.waitForSelector('.portrait[data-written]', { timeout: 5000 })
      const s = soft()
      const art = site.page.locator('.portrait .art')
      await art.tap()
      await sleep(900)
      s.ok((await warmth(site.page)) > 30 && (await warmth(site.page, 0.5, 0.6)) > 30, `tapped: the face (warmth ${await warmth(site.page)})`)
      await art.tap()
      await sleep(900)
      s.ok((await warmth(site.page)) < 15, `tapped again: the code (warmth ${await warmth(site.page)})`)
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('AC-157: the lens is the photograph; shown whole, a light page keeps the code around the face and a dark one does not', async () => {
    const site = await open({ viewport: VIEWPORTS.desktop, colorScheme: 'light' })
    try {
      await site.goto('/')
      await site.page.evaluate(() => (document.documentElement.dataset.palette = 'aurora'))
      await arrive(site.page)
      await ready(site.page)
      await site.page.waitForSelector('.portrait[data-written]', { timeout: 5000 })
      /** The chest, pixel by pixel, and how much of the accent the outline still shows. */
      const read = () =>
        site.page.evaluate(() => {
          const c = document.querySelector('.portrait canvas')
          const context = c.getContext('2d')
          const chest = context.getImageData(0, Math.round(c.height * 0.82), c.width, Math.round(c.height * 0.08)).data.join()
          const d = context.getImageData(0, 0, c.width, c.height).data
          let violet = 0
          for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 120 && d[i + 2] > 180 && d[i + 2] - d[i + 1] > 60) violet++
          return { chest, violet }
        })
      const button = site.page.locator('[data-portrait-toggle]')
      const s = soft()
      const code = await read()
      const box = await site.page.locator('.portrait .art').boundingBox()
      await site.page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.86)
      await sleep(600)
      s.ok((await read()).chest !== code.chest, 'the lens shows the photograph on the shoulders too')
      await site.page.mouse.move(2, 2)
      await sleep(600)
      await button.click()
      await sleep(900)
      const light = await read()
      s.ok((await warmth(site.page)) > 30, `light: the face is the photograph (warmth ${await warmth(site.page)})`)
      s.ok(light.chest === code.chest, 'light: the shoulders are still the code')
      s.ok(code.violet > 500 && light.violet > code.violet * 0.8, `light: the outline stays: ${code.violet} before, ${light.violet} after`)
      // On the way back the circle is still the face, not the whole photograph.
      await button.click()
      await sleep(60)
      s.ok((await read()).chest === code.chest, 'light: closing does not flash the photograph')
      await sleep(900)
      await button.click()
      await sleep(900)
      await site.page.evaluate(() => (document.documentElement.dataset.theme = 'dark'))
      await sleep(400)
      const dark = await read()
      s.ok((await warmth(site.page)) > 30 && dark.violet < 50, `dark: the whole photograph, no outline (${dark.violet})`)
      await site.page.evaluate(() => (document.documentElement.dataset.theme = 'light'))
      await sleep(400)
      s.ok((await read()).chest === code.chest, 'back on a light page: the code is around the face again')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('AC-152: the outline follows the palette and the ink follows the theme', async () => {
    const site = await open({ viewport: VIEWPORTS.desktop, colorScheme: 'light' })
    try {
      await site.goto('/')
      await arrive(site.page)
      await ready(site.page)
      await site.page.waitForSelector('.portrait[data-written]', { timeout: 5000 })
      /** Strongly colored pixels and pale ones: the outline is the first, dark-page letters the second. */
      const read = () =>
        site.page.evaluate(() => {
          const c = document.querySelector('.portrait canvas')
          const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
          let [red, violet, pale, dim] = [0, 0, 0, 0]
          for (let i = 0; i < d.length; i += 4 * 3) {
            if (d[i + 3] < 120) continue
            const [r, g, b] = [d[i], d[i + 1], d[i + 2]]
            if (r > 180 && r - g > 80 && r - b > 80) red++
            else if (b > 180 && b - g > 60) violet++
            else if (r > 180 && g > 180) pale++
            else if (r < 90 && g < 90) dim++
          }
          return { red, violet, pale, dim }
        })
      const s = soft()
      const coral = await read()
      s.ok(coral.red > 200 && coral.violet < 20 && coral.dim > coral.pale, `coral on light: ${JSON.stringify(coral)}`)
      await site.page.evaluate(() => (document.documentElement.dataset.palette = 'aurora'))
      const aurora = await read()
      s.ok(aurora.violet > 200 && aurora.red < 20, `aurora: ${JSON.stringify(aurora)}`)
      await site.page.evaluate(() => (document.documentElement.dataset.theme = 'dark'))
      const dark = await read()
      s.ok(dark.pale > dark.dim, `dark page, pale ink: ${JSON.stringify(dark)}`)
      // Far from the screen the change waits, and is there on the way back.
      await site.page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
      await sleep(200)
      await site.page.evaluate(() => (document.documentElement.dataset.palette = 'coral'))
      await arrive(site.page)
      await sleep(300)
      const back = await read()
      s.ok(back.red > 200 && back.violet < 20, `back in coral: ${JSON.stringify(back)}`)
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('AC-149: on paper, with forced colors, or with no canvas, the photograph is what shows', async () => {
    const visible = (page) => page.evaluate(() => [getComputedStyle(document.querySelector('.portrait img')).opacity, getComputedStyle(document.querySelector('.portrait canvas')).display])
    const site = await open({ viewport: VIEWPORTS.desktop })
    try {
      await site.goto('/')
      await arrive(site.page)
      await ready(site.page)
      const s = soft()
      await site.page.emulateMedia({ media: 'print' })
      s.equal(await visible(site.page), ['1', 'none'], 'print')
      await site.page.emulateMedia({ media: 'screen', forcedColors: 'active' })
      s.equal(await visible(site.page), ['1', 'none'], 'forced colors')
      s.done()
    } finally {
      await site.close()
    }
    const bare = await open({ viewport: VIEWPORTS.desktop })
    try {
      await bare.page.addInitScript(() => {
        const real = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (...args) {
          return this.closest('.portrait') ? null : real.apply(this, args)
        }
      })
      await bare.goto('/')
      await arrive(bare.page)
      await sleep(1200)
      assertEqual((await visible(bare.page))[0], '1', 'no canvas: the photograph stays')
    } finally {
      await bare.close()
    }
  })

  await t.check('Work, with JS: ARIA tabs, one panel at a time, arrows, Home and End', async () => {
    const site = await open({ viewport: VIEWPORTS.desktop })
    try {
      await site.goto('/')
      await site.page.locator('#work').scrollIntoViewIfNeeded()
      // Work hydrates when it nears the viewport; give it a moment before the first click.
      await sleep(600)
      const s = soft()

      const tablist = await site.page.evaluate(() => {
        const list = document.querySelector('[role="tablist"]')
        const tabs = [...document.querySelectorAll('[role="tab"]')]
        return {
          label: list?.getAttribute('aria-label'),
          orientation: list?.getAttribute('aria-orientation'),
          texts: tabs.map((tab) => [...tab.querySelectorAll('span')].map((span) => span.textContent?.trim())),
          wiring: tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls'))?.getAttribute('aria-labelledby') === tab.id),
        }
      })
      s.equal(tablist.label, 'Projects', 'tablist name')
      s.equal(tablist.orientation, 'vertical', 'tablist orientation')
      s.equal(tablist.texts, PROJECTS.map((p, i) => [`0${i + 1}`, p.name, p.stack]), 'tabs: number, name and stack')
      s.equal(tablist.wiring, [true, true, true], 'each tab controls the panel that is labelled by it')

      s.equal(await readInspector(site.page), { selected: 0, tabindex: [0, -1, -1], shownPanels: [0], focused: null }, 'initial state')

      await site.page.locator('#wk-t1').click()
      s.equal(await readInspector(site.page), { selected: 1, tabindex: [-1, 0, -1], shownPanels: [1], focused: 'wk-t1' }, 'after clicking the second tab')

      const projects = await readProjects(site.page)
      s.equal(core(projects), EXPECTED_PROJECTS, 'every panel has its name, layers and repository links')
      s.equal(projects[0]?.sentence, 'Designing. Nothing to try yet.', 'AC-170 a project in design says so where the links go')
      s.equal(projects[1]?.sentence, 'Source on GitHub', 'one repository')
      s.equal(
        await site.page.evaluate(() => [...document.querySelectorAll('.wk-stage')].map((stage) => getComputedStyle(stage.querySelector('.plate i')).borderTopStyle)),
        ['dashed', 'solid', 'solid'],
        'AC-170 only the project in design is drawn as a plan',
      )

      const press = async (key, expected, label) => {
        await site.page.keyboard.press(key)
        s.equal(await readInspector(site.page), expected, label)
      }
      await press('ArrowDown', { selected: 2, tabindex: [-1, -1, 0], shownPanels: [2], focused: 'wk-t2' }, 'ArrowDown moves to the next tab and focuses it')
      await press('ArrowDown', { selected: 0, tabindex: [0, -1, -1], shownPanels: [0], focused: 'wk-t0' }, 'ArrowDown wraps from the last tab to the first')
      await press('ArrowUp', { selected: 2, tabindex: [-1, -1, 0], shownPanels: [2], focused: 'wk-t2' }, 'ArrowUp wraps from the first tab to the last')
      await press('ArrowLeft', { selected: 1, tabindex: [-1, 0, -1], shownPanels: [1], focused: 'wk-t1' }, 'ArrowLeft goes back one')
      await press('ArrowRight', { selected: 2, tabindex: [-1, -1, 0], shownPanels: [2], focused: 'wk-t2' }, 'ArrowRight goes forward one')
      await press('Home', { selected: 0, tabindex: [0, -1, -1], shownPanels: [0], focused: 'wk-t0' }, 'Home goes to the first tab')
      await press('End', { selected: 2, tabindex: [-1, -1, 0], shownPanels: [2], focused: 'wk-t2' }, 'End goes to the last tab')
      await press('a', { selected: 2, tabindex: [-1, -1, 0], shownPanels: [2], focused: 'wk-t2' }, 'other keys do nothing')

      await site.page.keyboard.press('Tab')
      const afterTab = await site.page.evaluate(() => ({ onTab: document.activeElement?.getAttribute('role') === 'tab', in: document.activeElement?.closest('[role="tabpanel"]')?.id ?? null }))
      s.equal(afterTab, { onTab: false, in: 'wk-p2' }, 'Tab leaves the tab list and lands in the panel (roving tabindex)')
      s.equal(site.problems, [], 'console problems')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check("Work's JS is requested when the section nears the viewport, not before", async () => {
    const site = await open({ viewport: VIEWPORTS.desktop })
    const scripts = []
    site.page.on('request', (request) => {
      if (new URL(request.url()).pathname.endsWith('.js')) scripts.push(new URL(request.url()).pathname)
    })
    try {
      await site.goto('/')
      const atLoad = scripts.length
      // A jump straight to Contact never puts Work in or near the viewport.
      await site.page.locator('#contact').scrollIntoViewIfNeeded()
      await sleep(800)
      const afterContact = scripts.length
      await site.page.locator('#work').scrollIntoViewIfNeeded()
      await sleep(800)
      const s = soft()
      s.ok(atLoad > 0, 'the page requested its entry scripts')
      s.equal(afterContact, atLoad, 'scripts requested while only About, Tools and Contact were reached')
      s.ok(scripts.length > afterContact, `scripts requested once Work was near the viewport: ${scripts.slice(afterContact).join(', ') || 'none'}`)
      s.done()
    } finally {
      await site.close()
    }
  })

  // B7: each label hangs from the right corner of its plate. B9 / AC-28: at 12 widths, in all three projects,
  // neither the labels nor the diamond leave the stage or the viewport.
  for (const width of STACK_WIDTHS) {
    const viewport = { width, height: 800 }
    await t.check(`Work stack at ${width}px: every label sits at its plate's right vertex and inside the stage and the viewport`, async () => {
      const site = await open({ viewport })
      try {
        await site.goto('/')
        await site.page.locator('#work').scrollIntoViewIfNeeded()
        await sleep(600)
        const problems = []
        for (const [index, project] of PROJECTS.entries()) {
          await site.page.locator(`#wk-t${index}`).click()
          const found = await site.page.evaluate((panelIndex) => {
            const panel = document.getElementById(`wk-p${panelIndex}`)
            const stage = panel.querySelector('.wk-stage').getBoundingClientRect()
            return [...panel.querySelectorAll('.plate')].map((plate) => {
              // Probes at the four corners of the plate land where the 3D transform puts them on screen.
              const corners = [[0, 0], [100, 0], [0, 100], [100, 100]].map(([x, y]) => {
                const probe = document.createElement('b')
                probe.style.cssText = `position:absolute;left:${x}%;top:${y}%;width:0;height:0`
                plate.append(probe)
                const rect = probe.getBoundingClientRect()
                probe.remove()
                return { id: `${x},${y}`, x: rect.left, y: rect.top }
              })
              const right = corners.reduce((best, corner) => (corner.x > best.x ? corner : best))
              const tag = plate.querySelector('.tag').getBoundingClientRect()
              return {
                label: plate.querySelector('.tag').textContent,
                rightCorner: right.id,
                offCenter: Math.round(Math.abs((tag.top + tag.bottom) / 2 - right.y) * 10) / 10,
                overflowRight: Math.round((tag.right - stage.right) * 10) / 10,
                overflowLeft: Math.round((stage.left - Math.min(...corners.map((c) => c.x), tag.left)) * 10) / 10,
                overflowViewport: Math.round((Math.max(tag.right, ...corners.map((c) => c.x)) - document.documentElement.clientWidth) * 10) / 10,
              }
            })
          }, index)
          for (const plate of found) {
            if (plate.rightCorner !== '100,100') problems.push(`${project.name} / ${plate.label}: the right vertex is the ${plate.rightCorner} corner, not 100,100`)
            if (plate.offCenter > 1) problems.push(`${project.name} / ${plate.label}: ${plate.offCenter}px above or below the vertex`)
            if (plate.overflowRight > 0.5) problems.push(`${project.name} / ${plate.label}: ${plate.overflowRight}px past the right edge of the stage`)
            if (plate.overflowLeft > 0.5) problems.push(`${project.name} / ${plate.label}: ${plate.overflowLeft}px past the left edge of the stage`)
            if (plate.overflowViewport > 0.5) problems.push(`${project.name} / ${plate.label}: ${plate.overflowViewport}px past the right edge of the viewport`)
          }
          if (found.length !== project.layers.length) problems.push(`${project.name}: ${found.length} plates, expected ${project.layers.length}`)
        }
        assertEqual(problems, [], 'label placement')
      } finally {
        await site.close()
      }
    })
  }

  await t.check('Without JS the whole home is in the served HTML', async () => {
    const site = await open({ viewport: VIEWPORTS.desktop, javaScriptEnabled: false })
    try {
      await site.goto('/')
      const found = await site.page.evaluate(() => ({
        text: document.body.innerText.replace(/\s+/g, ' '),
        footer: document.querySelector('footer')?.getClientRects().length > 0,
      }))
      const s = soft()
      for (const text of ['I’m a Senior Software Engineer at Stori', 'Before Stori I was a full stack developer', 'Selected work.', 'observability and metrics', 'Have something to build?', 'Version 2, 2026']) {
        s.ok(found.text.includes(text), `the text "${text}" is on the page`)
      }
      s.equal(found.footer, true, 'the footer is shown')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('Work, without JS: the three projects as a plain list, the stacks open and the tab list hidden', async () => {
    const site = await open({ viewport: VIEWPORTS.desktop, javaScriptEnabled: false })
    try {
      await site.goto('/')
      const projects = await readProjects(site.page)
      const found = await site.page.evaluate(() => {
        const visible = (el) => el.getClientRects().length > 0
        const gaps = [...document.querySelectorAll('.wk-stack')].map((stack) => {
          const tops = [...stack.querySelectorAll('.tag')].map((tag) => tag.getBoundingClientRect()).sort((a, b) => a.top - b.top)
          return Math.min(...tops.slice(1).map((rect, i) => Math.round(rect.top - tops[i].bottom)))
        })
        return {
          tablistShown: visible(document.querySelector('[role="tablist"]')),
          panelsShown: [...document.querySelectorAll('[role="tabpanel"]')].map(visible),
          gaps,
        }
      })
      const s = soft()
      s.equal(found.tablistShown, false, 'the tab list is hidden: its buttons would do nothing')
      s.equal(found.panelsShown, [true, true, true], 'all three panels are visible')
      s.equal(core(projects), EXPECTED_PROJECTS, 'names, layers and repository links')
      s.ok(found.gaps.every((gap) => gap >= 0), `the labels of an open stack do not overlap (B2): gaps ${found.gaps.join(', ')} px`)
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('Work, when the bundle is late: the plain list shows at 8 s and the tabs come back when it arrives', async () => {
    const site = await open({ viewport: VIEWPORTS.desktop })
    try {
      await site.page.route(/\/_nuxt\/.*\.js$/, async (route) => {
        await sleep(8600)
        await route.continue()
      })
      await site.page.goto(new URL('./', base).href, { waitUntil: 'commit' })
      await site.page.waitForFunction(() => !document.documentElement.classList.contains('js'), undefined, { timeout: 9000 })
      const during = await site.page.evaluate(() => ({
        appReady: document.documentElement.classList.contains('app-ready'),
        flight: document.documentElement.classList.contains('flight'),
        tablist: document.querySelector('[role="tablist"]')?.getClientRects().length ?? 0,
        panels: [...document.querySelectorAll('[role="tabpanel"]')].filter((panel) => panel.getClientRects().length > 0).length,
      }))
      await site.page.waitForFunction(() => document.documentElement.classList.contains('app-ready'), undefined, { timeout: 10000 })
      const after = await site.page.evaluate(() => ({ js: document.documentElement.classList.contains('js') }))
      const s = soft()
      s.equal(during, { appReady: false, flight: false, tablist: 0, panels: 3 }, 'while the bundle has not started: no js, no flight, every project open')
      s.equal(after.js, true, 'the bundle puts the js class back when it does arrive')
      s.done()
    } finally {
      await site.close()
    }
  })

  for (const [viewport, columns] of [[VIEWPORTS.desktop, 4], [VIEWPORTS.tablet, 4], [VIEWPORTS.phone, 1]]) {
    await t.check(`AC-172 Tools: the request path in ${columns === 1 ? 'one column' : 'four columns'} at ${viewport.width}px`, async () => {
      const site = await open({ viewport })
      try {
        await site.goto('/')
        const found = await site.page.evaluate(() => {
          const steps = [...document.querySelectorAll('#tools ol > li')]
          return {
            steps: steps.map((step) => [...step.children].map((part) => part.textContent)),
            lefts: new Set(steps.map((step) => Math.round(step.getBoundingClientRect().left))).size,
            practice: document.querySelector('#tools .practice')?.textContent,
            frontend: [...document.querySelectorAll('#tools ul li')].map((li) => li.textContent),
            languages: document.querySelector('#tools .lang')?.textContent,
            spill: steps.filter((step) => step.scrollWidth > step.clientWidth + 1).length,
          }
        })
        const s = soft()
        s.equal(found.steps, PATH, 'the four steps of a request')
        s.equal(found.lefts, columns, 'distinct columns')
        s.equal(found.practice, PRACTICE, 'how it is built')
        s.equal(found.frontend, FRONTEND, 'the frontend list')
        s.equal(found.languages, 'Spanish, native. English, technical.', 'spoken languages line')
        s.equal(found.spill, 0, 'no step spills its plate')
        s.done()
      } finally {
        await site.close()
      }
    })
  }

  await t.check('AC-172 the dot crosses the path as it is scrolled, is gone at rest and never loops; none with reduced motion', async () => {
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const site = await open({ viewport: VIEWPORTS.desktop, reducedMotion })
      try {
        await site.goto('/')
        const read = () =>
          site.page.evaluate(() =>
            [...document.querySelectorAll('#tools ol > li + li')].map((step) => {
              const dot = getComputedStyle(step, '::after')
              return { drawn: dot.content !== 'none', opacity: Number(dot.opacity), loops: dot.animationIterationCount }
            }),
          )
        const s = soft()
        // Scroll until the path is 26% of the way through its own view timeline: the first dot is crossing.
        await site.page.evaluate(() => {
          const path = document.querySelector('#tools ol')
          const box = path.getBoundingClientRect()
          scrollTo({ top: box.top + scrollY - innerHeight + (innerHeight + box.height) * 0.26, behavior: 'instant' })
        })
        await sleep(600)
        const during = await read()
        if (reducedMotion === 'reduce') s.equal(during.map((dot) => dot.drawn), [false, false, false], 'no dot with reduced motion')
        else {
          s.equal(during.map((dot) => dot.opacity), [1, 0, 0], 'only the first line has its dot')
          s.equal(during.map((dot) => dot.loops), ['1', '1', '1'], 'once')
          await site.page.evaluate(() => document.querySelector('#tools .lang').scrollIntoView({ block: 'start', behavior: 'instant' }))
          await sleep(600)
          s.equal((await read()).map((dot) => dot.opacity), [0, 0, 0], 'gone once past')
        }
        s.done()
      } finally {
        await site.close()
      }
    }
  })

  await t.check('AC-173 "Contact." is as large as the other headings, in the ink of its field', async () => {
    for (const viewport of [VIEWPORTS.desktop, VIEWPORTS.phone]) {
      const site = await open({ viewport })
      try {
        await site.goto('/')
        const found = await site.page.evaluate(() => {
          const style = (id) => getComputedStyle(document.querySelector(`#${id} h2`))
          return { contact: style('contact').fontSize, tools: style('tools').fontSize, color: style('contact').color === getComputedStyle(document.getElementById('contact')).color }
        })
        const s = soft()
        s.equal(found.contact, found.tools, `${viewport.width}px: the size of "Tools."`)
        s.equal(found.color, true, `${viewport.width}px: the ink of the field`)
        s.done()
      } finally {
        await site.close()
      }
    }
  })

  await t.check('Contact and footer: the links go where the spec says', async () => {
    const site = await open({ viewport: VIEWPORTS.desktop })
    try {
      await site.goto('/')
      const found = await site.page.evaluate(() => {
        const link = (a) => ({ text: a.textContent?.replace(/\s+/g, ' ').trim(), href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel') })
        return {
          big: document.querySelector('#contact .big')?.textContent,
          mail: link(document.querySelector('#contact .mail')),
          sayHi: { ...link(document.querySelector('#contact .actions a')), action: document.querySelector('#contact .actions a')?.getAttribute('data-action') },
          socials: [...document.querySelectorAll('#contact .socials a')].map(link),
          footer: [...document.querySelectorAll('footer a')].map(link),
          footerText: document.querySelector('footer small')?.textContent,
        }
      })
      const s = soft()
      s.equal(found.big, 'Have something to build?', 'prompt')
      s.equal([found.mail.text, found.mail.href], ['me@ilmarlopez.com', 'mailto:me@ilmarlopez.com'], 'email link')
      s.equal([found.sayHi.text, found.sayHi.href, found.sayHi.action], ['Say hi', 'mailto:me@ilmarlopez.com', 'say-hi'], 'Say hi is a mailto: link the dialog (T-36) will take over')
      s.equal(
        found.socials.map((l) => [l.text, l.href]),
        [['CV PDF, 1 page', '/files/Ilmar-Lopez-CV.pdf'], ['GitHub', SOCIALS[0]], ['LinkedIn', SOCIALS[1]], ['WhatsApp', 'https://wa.me/526647291355'], ['DEV', SOCIALS[2]], ['CodePen', SOCIALS[3]]],
        'CV and social links, in order',
      )
      s.equal([found.socials[0].target, found.socials[0].rel], ['_blank', 'noopener'], 'the CV opens in a new tab without opener')
      s.equal(found.footer.map((l) => [l.text, l.href]), [['Ilmar Lopez', '#top'], ['All versions', '/versions'], ['Version 1, archived', 'https://v1.ilmarlopez.com']], 'footer links')
      s.equal(found.footerText, 'Version 2, 2026', 'edition note')
      const cv = await site.page.request.get(new URL('./files/Ilmar-Lopez-CV.pdf', base).href)
      s.equal([cv.status(), cv.headers()['content-type']], [200, 'application/pdf'], 'the CV link resolves to a PDF')
      // "PDF, 1 page" has to be true. Counts the page objects of the PDF itself.
      const pdf = fs.readFileSync('public/files/Ilmar-Lopez-CV.pdf').toString('latin1')
      s.equal((pdf.match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length, 1, 'the CV PDF has one page, as the link says')
      const allLinks = await site.page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')))
      // The one number the page publishes is the WhatsApp one.
      const banned = allLinks.filter((href) => !href.startsWith('https://wa.me/526647291355') && /wa\.me\/\+?\d|^tel:|phone=|facebook|twitch|twitter|x\.com/i.test(href))
      s.equal(banned, [], 'no other phone number, Facebook, Twitch or Twitter links anywhere on the page')
      s.done()
    } finally {
      await site.close()
    }
  })
})
