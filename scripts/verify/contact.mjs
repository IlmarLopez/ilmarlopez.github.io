// The sentence of Contact (AC-158 to AC-163, M-26): "I'm ___, I want to build ___, write me at ___".
//
// The build may have no access key, or a real one: every check puts a fake one in the HTML and answers for
// Web3Forms itself, so nothing here can send a message.
import AxeBuilder from '@axe-core/playwright'
import { eventually, main, VIEWPORTS } from './lib/browser.mjs'
import { soft } from './lib/check.mjs'
import { KEY, mockWeb3forms, setKey } from './lib/web3forms.mjs'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const EMAIL = 'me@ilmarlopez.com'
const HINT = 'Fill the blanks. WhatsApp doesn’t need your email.'
const NARROW = { width: 320, height: 640 }
const PERSON = { name: 'Ada Lovelace', message: 'an analytical engine', email: 'ada@example.com' }
const LONG = {
  name: 'Maximiliana Guadalupe Hernández de la Fuente',
  message: 'a payments API for small shops across Mexico, with webhooks, a dashboard and a supercalifragilisticexpialidocious_identifier_without_spaces',
  email: 'maximiliana.guadalupe.hernandez@acme-industries.com.mx',
}

const SAY = '#contact .say'
const blank = (name) => `${SAY} [name="${name}"]`
const SEND = `${SAY} .send`

/** A page as built with `key`, with Web3Forms answered here. */
async function contact(open, base, { key = KEY, path = '/', ...options } = {}) {
  const site = await open({ reducedMotion: 'reduce', ...options })
  await setKey(site.page, base, key)
  const mock = await mockWeb3forms(site.page)
  await site.goto(path)
  return { ...site, mock }
}

const show = (page) => page.locator('#contact .ways').evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }))

/** What of Contact can be seen: the sentence or the question as it was. */
const shape = (page) =>
  page.evaluate(() => {
    const seen = (selector) => Boolean(document.querySelector(selector)?.getClientRects().length)
    return {
      sentence: seen('#contact .say .sentence'),
      send: seen('#contact .send'),
      finish: seen('#contact .finish'),
      copy: seen('#contact .copy'),
      sayHi: seen('#contact .actions a'),
      question: seen('#contact .big'),
      mail: seen('#contact .mail'),
    }
  })
const SENTENCE = { sentence: true, send: true, finish: true, copy: true, sayHi: false, question: true, mail: true }
const PLAIN = { sentence: false, send: false, finish: false, copy: false, sayHi: true, question: true, mail: true }

const button = (page) => page.locator(SEND).textContent()
const status = (page) => page.locator(`${SAY} .status`).textContent()
const state = (page) => page.locator(SAY).getAttribute('data-state')
const focused = (page) => page.evaluate(() => document.activeElement?.getAttribute('name') ?? document.activeElement?.className)

async function fill(page, values) {
  for (const [name, value] of Object.entries(values)) await page.fill(blank(name), value)
}

/** Everything in Contact that reaches past a side of the window, and every blank that hides part of its text. */
const clipped = (page) =>
  page.evaluate(() => {
    const past = [...document.querySelectorAll('#contact :is(h2, .ask, .sentence, .blank, .send, .wa, .status, .mail, .copy, .socials, .done)')]
      .filter((el) => el.getClientRects().length)
      .filter((el) => el.getBoundingClientRect().left < -0.5 || el.getBoundingClientRect().right > innerWidth + 0.5)
      .map((el) => `past the edge: ${el.className}`)
    // A field that is left shows its own text, unless it is too long even when small: then the copy behind it does.
    document.activeElement?.blur()
    const hidden = [...document.querySelectorAll('#contact .blank :is(input, textarea)')]
      .filter((el) => el.getClientRects().length)
      .map((el) => (el.parentElement.hasAttribute('data-over') ? el.previousElementSibling : el))
      .filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1 || getComputedStyle(el).visibility === 'hidden' || getComputedStyle(el).color === 'rgba(0, 0, 0, 0)')
      .map((el) => `text not whole in ${el.parentElement.querySelector('[name]').name}: ${el.scrollWidth}x${el.scrollHeight} in ${el.clientWidth}x${el.clientHeight}`)
    return [...past, ...hidden]
  })

await main('contact', async (t, { base, open }) => {
  await t.check('AC-158 the finished sentence is sent, and the answer names the visitor and the address', async () => {
    const s = soft()
    const site = await contact(open, base)
    try {
      const { page, mock } = site
      s.equal(await shape(page), SENTENCE, 'with a script and a key')
      await show(page)
      await fill(page, { ...PERSON, message: `  ${PERSON.message}...  ` })
      s.equal(await button(page), 'Send email →', 'the button')
      await page.click(SEND)
      s.equal(await eventually(() => state(page), 'sent'), 'sent', 'the state')
      s.equal(
        mock.calls.map(({ body }) => [body.access_key, body.name, body.email, body.message, body.botcheck]),
        [[KEY, PERSON.name, PERSON.email, 'I want to build an analytical engine.', false]],
        'what Web3Forms got',
      )
      s.equal((await page.locator(`${SAY} .done .sentence`).textContent()).trim(), `Sent. Talk soon, Ada. I’ll answer at ${PERSON.email}.`, 'the answer')
      s.equal(await focused(page), 'done', 'the focus is on the answer')
      s.equal(await page.locator(SEND).isVisible(), false, 'the sentence is put away')

      await page.click(`${SAY} .again`)
      s.equal([await button(page), await focused(page), await page.inputValue(blank('name')), await state(page)], ['Send email →', 'name', '', null], 'Write another')
      s.equal(site.problems, [], 'console')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('AC-159 a blank that is missing or wrong is not sent: the focus goes to it and it says why', async () => {
    const s = soft()
    const site = await contact(open, base)
    try {
      const { page, mock } = site
      await show(page)
      const why = async (label, name, words) => {
        await page.click(SEND)
        s.equal([await focused(page), await status(page), await page.getAttribute(blank(name), 'aria-invalid')], [name, words, 'true'], label)
      }
      await why('nothing filled', 'name', 'Add your name so I can reply.')
      await page.fill(blank('name'), PERSON.name)
      s.equal([await button(page), await page.getAttribute(blank('name'), 'aria-invalid'), await status(page)], ['Send email →', null, HINT], 'typing takes the mark off')
      await why('no idea', 'message', 'Write a few words so I know what this is about.')
      await page.fill(blank('message'), '   ')
      await why('only spaces', 'message', 'Write a few words so I know what this is about.')
      await fill(page, { message: PERSON.message, email: 'ada@example' })
      s.equal(await status(page), 'Check your email, or send it on WhatsApp without one.', 'a half address')
      await why('half an address', 'email', 'Write it as name@example.com.')
      s.equal(await page.getAttribute(blank('email'), 'aria-describedby'), 'say-status', 'the reason describes the field')
      s.equal(mock.calls.length, 0, 'nothing was sent')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('AC-159 when it does not go through, the words stay, the address is offered and it can be sent again', async () => {
    const s = soft()
    const site = await contact(open, base)
    try {
      const { page, mock } = site
      await show(page)
      await fill(page, PERSON)
      for (const [label, reply] of [['refused', { status: 429, body: { success: false }, delay: 20 }], ['no network', { abort: true, delay: 20 }]]) {
        Object.assign(mock.reply, reply)
        await page.click(SEND)
        const text = `That did not go through. Your words are still here. Try again, or write to ${EMAIL}.`
        s.equal(await eventually(() => status(page), text), text, `${label}: the message`)
        s.equal(await page.getAttribute(`${SAY} .status a`, 'href'), `mailto:${EMAIL}`, `${label}: the link`)
        s.equal(
          [await page.inputValue(blank('name')), await page.inputValue(blank('message')), await page.inputValue(blank('email')), await button(page), await state(page)],
          [PERSON.name, PERSON.message, PERSON.email, 'Send email →', null],
          `${label}: what stays`,
        )
        s.equal(await page.locator(blank('name')).getAttribute('readonly'), null, `${label}: it can be edited`)
      }
      Object.assign(mock.reply, { abort: false, status: 200, body: { success: true }, delay: 600 })
      await page.click(SEND)
      s.equal([await eventually(() => button(page), 'Sending…'), await page.locator(SEND).isDisabled()], ['Sending…', true], 'while it goes')
      await page.locator(blank('email')).press('Enter')
      s.equal(await eventually(() => state(page), 'sent', { timeout: 4000 }), 'sent', 'the third try')
      s.equal(mock.calls.length, 3, 'Enter while sending does not send twice')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('AC-160 keyboard: the blanks in order, Enter sends from any of them, Shift+Enter is a new line', async () => {
    const s = soft()
    const site = await contact(open, base, { viewport: VIEWPORTS.desktop })
    try {
      const { page, mock } = site
      await show(page)
      const url = page.url()
      await page.focus(blank('name'))
      const line = () => page.evaluate(() => getComputedStyle(document.activeElement.parentElement, '::after').borderBottomWidth)
      s.equal(await line(), '6px', 'the focused blank has a thicker line')
      const stops = []
      for (let i = 0; i < 5; i += 1) {
        await page.keyboard.press('Tab')
        stops.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label') ?? document.activeElement.textContent.trim()))
      }
      s.equal(stops, ['What you want to build', 'Your email', 'Send email →', 'Send on WhatsApp to Ilmar Lopez', EMAIL], 'Tab order after the name')
      await page.focus(blank('name'))
      await page.keyboard.type(PERSON.name)
      await page.keyboard.press('Enter')
      s.equal([await focused(page), mock.calls.length, page.url()], ['message', 0, url], 'Enter with blanks left goes to the next one')
      await page.keyboard.type('two things')
      await page.keyboard.press('Shift+Enter')
      await page.keyboard.type('and more')
      s.equal(await page.inputValue(blank('message')), 'two things\nand more', 'Shift+Enter')
      await fill(page, { email: PERSON.email })
      await page.focus(blank('message'))
      await page.keyboard.press('Enter')
      s.equal(await eventually(() => state(page), 'sent'), 'sent', 'Enter in the message')
      s.equal([mock.calls[0]?.body.message, page.url()], ['I want to build two things\nand more.', url], 'sent, without leaving the page')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('AC-160 every text has AA contrast, at rest, filled and hovered, in every palette, and axe finds nothing serious', async () => {
    const s = soft()
    for (const [colorScheme, palette] of ['light', 'dark'].flatMap((scheme) => ['coral', 'aurora', 'lima'].map((name) => [scheme, name]))) {
      const site = await contact(open, base, { colorScheme })
      try {
        const { page } = site
        await page.evaluate((name) => (document.documentElement.dataset.palette = name), palette)
        await show(page)
        await page.waitForTimeout(250)
        const ratios = () =>
          page.evaluate(() => {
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
            const on = (selector, pseudo) => contrast(getComputedStyle(document.querySelector(selector), pseudo).color, field)
            const send = getComputedStyle(document.querySelector('#contact .send'))
            const empty = document.querySelector('#contact .send').hasAttribute('data-empty') && !document.querySelector('#contact .send:hover')
            return {
              text: Math.min(on('#contact .say .sentence'), on('#contact .finish'), on('#contact .big'), on('#contact .status'), on('#contact .copy')),
              typed: on('#contact .say [name="name"]'),
              example: on('#contact .say [name="email"]', '::placeholder'),
              label: contrast(send.color, empty ? field : send.backgroundColor),
              fill: empty ? null : contrast(send.backgroundColor, field),
            }
          })
        const check = (found, when) =>
          s.ok(
            found.text >= 4.5 && found.typed >= 4.5 && found.example >= 4.5 && found.label >= 4.5 && (found.fill === null || found.fill >= 3),
            `${palette} ${colorScheme}, ${when}: ${JSON.stringify(found)}`,
          )
        check(await ratios(), 'empty')
        await page.hover(SEND)
        await page.waitForTimeout(250)
        check(await ratios(), 'empty, hovered')
        await fill(page, { name: PERSON.name, message: PERSON.message, email: PERSON.email })
        await page.fill(blank('email'), '')
        await page.hover(SEND)
        await page.waitForTimeout(250)
        check(await ratios(), 'one left, hovered')
        await page.fill(blank('email'), PERSON.email)
        await page.mouse.move(0, 0)
        await page.waitForTimeout(250)
        const filled = await page.evaluate(() => getComputedStyle(document.querySelector('#contact .send')).backgroundColor)
        await page.hover(SEND)
        await page.waitForTimeout(250)
        s.ok((await page.evaluate(() => getComputedStyle(document.querySelector('#contact .send')).backgroundColor)) !== filled, `${palette} ${colorScheme}: the button answers the pointer`)
        const hovered = await page.evaluate(() => {
          const send = getComputedStyle(document.querySelector('#contact .send'))
          return [send.color, send.backgroundColor]
        })
        s.ok(hovered[0] !== hovered[1], `${palette} ${colorScheme}: the label shows under the pointer`)
        if (palette === 'coral' || (palette === 'aurora' && colorScheme === 'light')) {
          const { violations } = await new AxeBuilder({ page }).include('#contact').withTags(TAGS).analyze()
          s.equal(violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id}: ${v.nodes[0]?.target}`), [], `${palette} ${colorScheme}: axe`)
        }
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('AC-161 long words stay inside the window and are read whole, from 320 px up', async () => {
    const s = soft()
    for (const viewport of [NARROW, VIEWPORTS.phone, VIEWPORTS.tablet, VIEWPORTS.desktop]) {
      const site = await contact(open, base, { viewport })
      try {
        const { page } = site
        await show(page)
        s.equal(await clipped(page), [], `${viewport.width}px, empty`)
        await fill(page, LONG)
        s.equal(await clipped(page), [], `${viewport.width}px, filled`)
        s.ok(await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#contact [name="email"]')).fontSize) >= 16), `${viewport.width}px: the address stays readable`)
        const dot = () => page.evaluate(() => document.querySelector('#contact .wraps + .dot').getClientRects().length)
        s.equal(await dot(), 0, `${viewport.width}px: no full stop off to the side of a blank of several lines`)
        await page.fill(blank('message'), 'an app')
        s.equal(await dot(), 1, `${viewport.width}px: the full stop is back on one line`)
        await page.fill(blank('message'), LONG.message)
        await page.click(SEND)
        await eventually(() => state(page), 'sent')
        s.equal(await clipped(page), [], `${viewport.width}px, sent`)
        if (viewport.width === NARROW.width) {
          await page.click(`${SAY} .again`)
          await fill(page, LONG)
          await page.setViewportSize({ width: 1200, height: 800 })
          await page.setViewportSize(NARROW)
          s.equal(await eventually(() => clipped(page), []), [], 'after the window grows and shrinks again')
        }
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  // Filling a field sets its value at once; only typing shows what a browser scrolls on the way.
  await t.check('AC-161 typed key by key, no blank is left scrolled inside: the start of each word stays in sight', async () => {
    const s = soft()
    for (const viewport of [VIEWPORTS.phone, VIEWPORTS.desktop]) {
      const site = await contact(open, base, { viewport })
      try {
        const { page } = site
        await show(page)
        for (const [name, value] of [['name', 'Juan'], ['message', 'a payments API for small shops in Mexico'], ['email', 'juan@acme.com']]) {
          await page.focus(blank(name))
          await page.keyboard.type(value)
          const inside = () =>
            page.locator(blank(name)).evaluate((el) => [el.scrollLeft, el.scrollTop, el.scrollWidth - el.clientWidth <= 0, el.scrollHeight - el.clientHeight <= 0])
          s.equal(await eventually(inside, [0, 0, true, true]), [0, 0, true, true], `${viewport.width}px, ${name}, while it has the focus`)
        }
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('AC-164 "Send on WhatsApp" opens the chat with the blanks written, and sends nothing else', async () => {
    const s = soft()
    const site = await contact(open, base)
    try {
      await show(site.page)
      const link = site.page.locator('#contact .wa')
      const text = async () => new URL(await link.getAttribute('href')).searchParams.get('text')
      s.equal((await link.getAttribute('href')).split('?')[0], 'https://wa.me/526647291355', 'address')
      s.equal(await text(), 'Hi Ilmar', 'nothing written')
      await fill(site.page, { message: 'an app & a “site”?' })
      s.equal(await text(), 'Hi Ilmar. I want to build an app & a “site”?.', 'only what to build')
      await fill(site.page, { name: 'Ana', message: 'an app.' })
      s.equal(await text(), 'Hi Ilmar, I’m Ana. I want to build an app.', 'name and what to build')
      s.equal(await link.getAttribute('target'), '_blank', 'opens aside')
      s.equal(site.mock.calls.length, 0, 'nothing sent by email')
      s.equal(await site.page.locator('#contact .socials a[href="https://wa.me/526647291355"]').count(), 1, 'also with the links')
    } finally {
      await site.close()
    }
    s.done()
  })

  await t.check('AC-165 one button leads, the words above the buttons say what can be sent, and WhatsApp lights up without an email', async () => {
    const s = soft()
    for (const [label, options, ready] of [
      ['mouse', { viewport: VIEWPORTS.desktop }, 'Press Enter to send the email.'],
      ['touch', { viewport: NARROW, touch: true }, 'Ready when you are.'],
    ]) {
      const site = await contact(open, base, options)
      try {
        const { page } = site
        await show(page)
        const look = () => page.evaluate(() => {
          const get = (selector) => document.querySelector(`#contact ${selector}`)
          return {
            filled: getComputedStyle(get('.send')).backgroundColor !== getComputedStyle(get('.wa')).backgroundColor,
            above: get('.status').getBoundingClientRect().bottom <= get('.send').getBoundingClientRect().top,
            ready: get('.wa').hasAttribute('data-ready'),
          }
        })
        s.equal([await look(), await status(page)], [{ filled: true, above: true, ready: false }, HINT], `${label}: at rest`)
        await fill(page, { name: PERSON.name, message: PERSON.message })
        s.equal([(await look()).ready, await status(page)], [true, 'Add your email, or send it on WhatsApp without one.'], `${label}: no email yet`)
        await fill(page, { email: PERSON.email })
        s.equal(await status(page), ready, `${label}: all written`)
      } finally {
        await site.close()
      }
    }
    s.done()
  })

  await t.check('AC-162 without JavaScript, without a key and in print, the section is the question and "Say hi"', async () => {
    const s = soft()
    for (const [label, options, print] of [
      ['without JavaScript', { javaScriptEnabled: false }],
      ['without a key', { key: '' }],
      ['in print', {}, true],
    ]) {
      const site = await contact(open, base, options)
      try {
        if (print) await site.page.emulateMedia({ media: 'print' })
        s.equal(await eventually(() => shape(site.page), PLAIN), PLAIN, label)
        const size = await site.page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#contact .big')).fontSize))
        s.ok(size > 40, `${label}: the question is ${size}px, not the large one`)
      } finally {
        await site.close()
      }
    }
    // A build with a key shows the sentence from the first paint: nothing is swapped when the scripts arrive.
    const site = await open({ reducedMotion: 'reduce' })
    try {
      let release
      const held = new Promise((resolve) => (release = resolve))
      await setKey(site.page, base, KEY)
      await site.page.route('**/_nuxt/**/*.js', async (route) => {
        await held
        await route.fallback()
      })
      await site.page.goto(base, { waitUntil: 'commit' })
      await site.page.locator('footer').waitFor({ state: 'attached' })
      s.equal(await eventually(() => shape(site.page), SENTENCE), SENTENCE, 'before any script')
      release()
    } finally {
      await site.close()
    }
    s.done()
  })

  await t.check('the sentence waits out of view and rises once; tall text and a Tab into it show it too', async () => {
    const s = soft()
    const rise = (page) => page.getAttribute(`${SAY} .compose .sentence`, 'data-rise')
    const site = await contact(open, base, { reducedMotion: 'no-preference' })
    try {
      const { page } = site
      s.equal(await eventually(() => rise(page), 'waiting', { timeout: 4000 }), 'waiting', 'out of view')
      await show(page)
      s.equal(await eventually(() => rise(page), 'play', { timeout: 4000 }), 'play', 'in view')
    } finally {
      await site.close()
    }
    const large = () => addEventListener('DOMContentLoaded', () => (document.documentElement.style.fontSize = '200%'))
    const tall = await contact(open, base, { reducedMotion: 'no-preference', viewport: { width: 320, height: 400 }, initScripts: [{ fn: large }] })
    try {
      const { page } = tall
      await eventually(() => rise(page), 'waiting', { timeout: 4000 })
      s.ok(await page.evaluate(() => document.querySelector('#contact .say .sentence').offsetHeight > 2 * innerHeight), 'the case: a sentence over two windows tall')
      await page.locator(`${SAY} .compose .sentence`).evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
      s.equal(await eventually(() => rise(page), 'play', { timeout: 4000 }), 'play', 'a tall sentence')
    } finally {
      await tall.close()
    }
    const tabbed = await contact(open, base, { reducedMotion: 'no-preference' })
    try {
      const { page } = tabbed
      await eventually(() => rise(page), 'waiting', { timeout: 4000 })
      await page.evaluate(() => document.querySelector('#contact [name="name"]').focus({ preventScroll: true }))
      s.equal(await rise(page), 'play', 'focus reaches a blank still out of view')
    } finally {
      await tabbed.close()
    }
    s.done()
  })

  await t.check('the sentence works after coming back from another page, "Copy" copies the address, and the sending code waits', async () => {
    const s = soft()
    const site = await contact(open, base, { viewport: VIEWPORTS.desktop })
    try {
      const { page, mock } = site
      const senders = []
      page.on('response', async (response) => {
        if (!response.url().endsWith('.js')) return
        const text = await response.text().catch(() => '')
        if (text.includes('api.web3forms.com')) senders.push(response.url())
      })
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
      await page.locator('footer a[href$="/versions"]').click()
      await page.waitForURL(/versions/)
      await page.getByRole('link', { name: 'You are here' }).click()
      await page.locator(SEND).waitFor({ state: 'attached' })
      await show(page)
      await page.click('#contact .copy')
      s.equal(await eventually(() => page.locator('#contact .copy').textContent(), 'Copied'), 'Copied', 'the label')
      s.equal(await page.evaluate(() => navigator.clipboard.readText()), EMAIL, 'the clipboard')
      await fill(page, PERSON)
      s.equal(await button(page), 'Send email →', 'the script has read the blanks')
      s.equal(senders, [], 'the sending code before anything is sent')
      await page.click(SEND)
      s.equal(await eventually(() => state(page), 'sent'), 'sent', 'sent')
      s.equal(mock.calls.length, 1, 'one message')
      s.ok(senders.length > 0, 'the sending code arrives with the first send')
      s.done()
    } finally {
      await site.close()
    }
  })
})
