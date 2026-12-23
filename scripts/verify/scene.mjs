// AC-111 to AC-115: the hero's pointer layer ("Profundidad"). Who gets the lines, who does not even download them,
// that they never cross the text, and that nothing runs at rest.
import { main, VIEWPORTS, eventually } from './lib/browser.mjs'
import { assertEqual, soft } from './lib/check.mjs'
import { flyTo } from './lib/journey.mjs'

/** Fixes what the browser says about the device, so the result does not depend on the machine that runs this. */
const device = ({ cores = 8, memory = 8, saveData = false } = {}) => ({
  fn: ({ cores, memory, saveData }) => {
    const set = (name, value) => Object.defineProperty(Navigator.prototype, name, { configurable: true, get: () => value })
    set('hardwareConcurrency', cores)
    set('deviceMemory', memory)
    set('connection', { saveData })
  },
  arg: { cores, memory, saveData },
})

const COUNT_FRAMES = {
  fn: () => {
    window.__frames = 0
    const request = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (callback) => {
      window.__frames += 1
      return request(callback)
    }
  },
}

const canvases = (page) => page.evaluate(() => document.querySelectorAll('.scene canvas').length)

/** Opens the home page and records whether a script that draws lines was requested. */
async function visit(open, options) {
  const site = await open(options)
  const scripts = []
  site.page.on('response', (response) => {
    if (/\.js$/.test(new URL(response.url()).pathname)) scripts.push(response.text().catch(() => ''))
  })
  await site.goto('/')
  await site.page.waitForTimeout(800)
  const requested = async () => (await Promise.all(scripts)).some((code) => code.includes('perspectiveOrigin') && code.includes('clearRect'))
  return { site, requested }
}

/** The strongest line pixel (alpha, 0 to 255) over each text of the hero and the ruler, and anywhere at all. */
const inkOver = (page) =>
  page.evaluate(() => {
    const canvas = document.querySelector('.scene canvas')
    const pen = canvas.getContext('2d')
    const frame = canvas.getBoundingClientRect()
    const density = canvas.width / frame.width
    const strongest = (box) => {
      const x = Math.max(0, Math.floor((box.left - frame.left) * density))
      const y = Math.max(0, Math.floor((box.top - frame.top) * density))
      const { data } = pen.getImageData(x, y, Math.ceil(box.width * density), Math.ceil(box.height * density))
      let max = 0
      for (let i = 3; i < data.length; i += 4) max = Math.max(max, data[i])
      return max
    }
    const letters = (el) => {
      const range = document.createRange()
      range.selectNodeContents(el)
      return range.getBoundingClientRect()
    }
    const hero = document.querySelector('.plane--hero')
    const [first, second] = hero.querySelectorAll('h1 .ln > span')
    const [sayHi, cv] = hero.querySelectorAll('.actions > *')
    return {
      text: {
        greeting: strongest(letters(first)),
        name: strongest(letters(second)),
        lead: strongest(letters(hero.querySelector('h1 + p'))),
        sayHi: strongest(sayHi.getBoundingClientRect()),
        cv: strongest(cv.getBoundingClientRect()),
        ruler: strongest(document.querySelector('.depth').getBoundingClientRect()),
      },
      anywhere: strongest(frame),
    }
  })

const NO_INK = { greeting: 0, name: 0, lead: 0, sayHi: 0, cv: 0, ruler: 0 }

await main('scene', async (t, { open }) => {
  for (const [who, options] of [
    ['few cores', { initScripts: [device({ cores: 2 })] }],
    ['little memory', { initScripts: [device({ memory: 2 })] }],
    ['data saver', { initScripts: [device({ saveData: true })] }],
    ['a narrow window', { viewport: { width: 700, height: 900 }, initScripts: [device()] }],
    ['a phone', { viewport: { width: 390, height: 844 }, touch: true, initScripts: [device()] }],
    ['a touch tablet', { viewport: VIEWPORTS.tablet, touch: true, initScripts: [device()] }],
    ['reduced motion', { reducedMotion: 'reduce', initScripts: [device()] }],
    ['no JavaScript', { javaScriptEnabled: false }],
  ]) {
    await t.check(`${who}: the lines are never requested and the hero is complete over its gradient`, async () => {
      const { site, requested } = await visit(open, options)
      try {
        const found = await site.page.evaluate(() => {
          const scene = document.querySelector('.scene')
          const light = getComputedStyle(scene, '::before')
          const box = scene.getBoundingClientRect()
          return {
            gradient: light.backgroundImage.includes('radial-gradient'),
            fills: Math.round(box.width) === document.documentElement.clientWidth && box.height > innerHeight * 0.8,
            name: document.querySelector('h1').getBoundingClientRect().width > 0,
          }
        })
        const s = soft()
        s.equal(await requested(), false, 'the code of the lines was requested')
        s.equal(await canvases(site.page), 0, 'canvases')
        s.equal(found, { gradient: true, fills: true, name: true }, 'the gradient is there, fills the hero, and the name shows')
        // With JavaScript off the browser drops the script preloads it had started. Those are not problems of the page.
        const problems = options.javaScriptEnabled === false ? site.problems.filter((line) => !/^request failed: .*\.js$/.test(line)) : site.problems
        s.equal(problems, [], 'console problems')
        s.done()
      } finally {
        await site.close()
      }
    })
  }

  await t.check('a capable desktop gets one decorative canvas, at most 1.5 pixels per px, that takes no clicks', async () => {
    const { site, requested } = await visit(open, { initScripts: [device()] })
    try {
      const s = soft()
      s.equal(await requested(), true, 'the code of the lines was requested')
      s.equal(await canvases(site.page), 1, 'canvases')
      const found = await site.page.evaluate(() => {
        const canvas = document.querySelector('.scene canvas')
        return {
          hidden: canvas.closest('[aria-hidden="true"]') !== null,
          pointer: getComputedStyle(canvas).pointerEvents,
          density: canvas.width / canvas.clientWidth <= 1.5,
        }
      })
      s.equal(found, { hidden: true, pointer: 'none', density: true }, 'canvas')
      s.equal(site.problems, [], 'console problems')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('no line crosses the text, at rest or with the pointer on it, in light and dark', async () => {
    const s = soft()
    for (const viewport of [VIEWPORTS.desktop, VIEWPORTS.wide, { width: 1024, height: 768 }]) {
      for (const colorScheme of ['light', 'dark']) {
        const { site } = await visit(open, { viewport, colorScheme, initScripts: [device()] })
        try {
          const where = `${viewport.width}×${viewport.height} ${colorScheme}`
          const rest = await inkOver(site.page)
          s.equal(rest.text, NO_INK, `${where}, at rest: line alpha over each text`)
          s.ok(rest.anywhere > 0, `${where}: there are lines somewhere`)
          for (const selector of ['h1 .ln:last-child', 'h1 + p', '.actions']) {
            const box = await site.page.locator(`.plane--hero ${selector}`).boundingBox()
            await site.page.mouse.move(box.x + 120, box.y + box.height / 2, { steps: 4 })
            await site.page.waitForTimeout(700)
            s.equal((await inkOver(site.page)).text, NO_INK, `${where}, pointer on ${selector}: line alpha over each text`)
          }
        } finally {
          await site.close()
        }
      }
    }
    s.done()
  })

  await t.check('the first card leans with the pointer, 3 degrees at most, and is flat when it is in front', async () => {
    const { site } = await visit(open, { initScripts: [device()] })
    try {
      const lean = () => site.page.evaluate(() => ['--rx', '--ry'].map((name) => Math.abs(parseFloat(document.querySelector('.card').style.getPropertyValue(name)) || 0)))
      const s = soft()
      await site.page.mouse.move(700, 400)
      await site.page.mouse.move(1270, 780, { steps: 5 })
      await site.page.waitForTimeout(1200)
      const away = await lean()
      s.ok(away.every((deg) => deg > 1 && deg <= 3), `pointer in the corner: ${away} degrees`)
      await flyTo(site.page, 0.25)
      s.equal(await lean(), [0, 0], 'the card in front')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('the lean needs a fine pointer, not a strong device', async () => {
    const { site } = await visit(open, { initScripts: [device({ cores: 2 })] })
    try {
      await site.page.mouse.move(700, 400)
      await site.page.mouse.move(1270, 780, { steps: 5 })
      await site.page.waitForTimeout(1200)
      const leaning = await site.page.evaluate(() => parseFloat(document.querySelector('.card').style.getPropertyValue('--ry')) > 1)
      assertEqual(leaning, true, 'the card leans on a device with two cores')
    } finally {
      await site.close()
    }
  })

  await t.check('the lines move with the scroll and with the theme, and nothing is drawn at rest', async () => {
    const { site } = await visit(open, { initScripts: [device(), COUNT_FRAMES] })
    try {
      const picture = () => site.page.evaluate(() => document.querySelector('.scene canvas').toDataURL().length)
      const still = async (where) => {
        await site.page.evaluate(() => { window.__frames = 0 })
        await site.page.waitForTimeout(500)
        s.equal(await site.page.evaluate(() => window.__frames), 0, `${where}: frames requested in 500 ms`)
      }
      const s = soft()
      await still('after loading')
      const first = await picture()
      await site.page.mouse.move(700, 400)
      await site.page.mouse.move(800, 620, { steps: 5 })
      await site.page.waitForTimeout(2000)
      await still('after the pointer stops')
      const pointed = await picture()
      s.ok(pointed !== first, 'the drawing changes with the pointer')
      await flyTo(site.page, 0.5)
      await site.page.waitForTimeout(1200)
      await still('after the scroll stops')
      s.ok((await picture()) !== pointed, 'the drawing changes with the scroll')
      const before = await picture()
      await site.page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'))
      s.ok((await eventually(async () => (await picture()) !== before, true)) === true, 'the drawing changes with the theme')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('if the code of the lines does not arrive, the hero stays complete and the page reports no exception', async () => {
    const site = await open({ initScripts: [device()] })
    try {
      const errors = []
      site.page.on('pageerror', (error) => errors.push(error.message))
      await site.page.route('**/_nuxt/*.js', async (route) => {
        const response = await route.fetch()
        const body = await response.text()
        return body.includes('clearRect') && body.includes('perspectiveOrigin') ? route.abort() : route.fulfill({ response, body })
      })
      await site.goto('/')
      await site.page.waitForTimeout(800)
      const s = soft()
      s.equal(await canvases(site.page), 0, 'canvases')
      s.equal(await site.page.evaluate(() => document.documentElement.classList.contains('flight-ready')), true, 'the flight still runs')
      s.equal(errors, [], 'uncaught exceptions')
      s.done()
    } finally {
      await site.close()
    }
  })
})
