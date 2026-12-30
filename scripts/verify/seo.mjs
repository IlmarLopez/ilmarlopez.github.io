// AC-128 to AC-131: what a search engine and a shared link read. The expected values are written here, not
// imported from the app, so a wrong change to the data or to utils/seo.ts is noticed.
import { main } from './lib/browser.mjs'
import { assertEqual, assertOk, soft } from './lib/check.mjs'

const ORIGIN = 'https://ilmarlopez.com'
const TITLE = 'Ilmar Lopez, Senior Software Engineer'
const DESCRIPTION = 'At Stori, a Mexican fintech, I build serverless APIs in Go and Python on AWS. Experience, projects and contact.'
const ALT = 'Ilmar Lopez, Senior Software Engineer at Stori'
const CARD = `${ORIGIN}/og.png`

const META = {
  'name=description': DESCRIPTION,
  'property=og:type': 'website',
  'property=og:title': TITLE,
  'property=og:description': DESCRIPTION,
  'property=og:url': `${ORIGIN}/`,
  'property=og:image': CARD,
  'property=og:image:type': 'image/png',
  'property=og:image:width': '1200',
  'property=og:image:height': '630',
  'property=og:image:alt': ALT,
  'name=twitter:card': 'summary_large_image',
  'name=twitter:title': TITLE,
  'name=twitter:description': DESCRIPTION,
  'name=twitter:image': CARD,
  'name=twitter:image:alt': ALT,
}

/** Every value of each tag, so a tag that is missing or written twice shows. */
const head = (page) =>
  page.evaluate(
    (keys) => ({
      title: document.title,
      canonical: [...document.querySelectorAll('link[rel=canonical]')].map((link) => link.getAttribute('href')),
      meta: Object.fromEntries(keys.map((key) => [key, [...document.querySelectorAll(`meta[${key.split('=')[0]}="${key.slice(key.indexOf('=') + 1)}"]`)].map((tag) => tag.content)])),
      people: [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => script.textContent),
    }),
    Object.keys(META),
  )

/** Chunk names of a PNG or a WebP, to see that no photograph carries where or how it was taken. */
function chunks(bytes) {
  const png = bytes.subarray(1, 4).toString('latin1') === 'PNG'
  const names = []
  for (let at = png ? 8 : 12; at + 8 <= bytes.length; ) {
    const name = bytes.subarray(png ? at + 4 : at, png ? at + 8 : at + 4).toString('latin1')
    const length = png ? bytes.readUInt32BE(at) : bytes.readUInt32LE(at + 4)
    names.push(name)
    at += png ? 12 + length : 8 + length + (length % 2)
  }
  return names
}

const METADATA = ['EXIF', 'XMP ', 'eXIf', 'tEXt', 'iTXt', 'zTXt']

await main('seo', async (t, { base, open }) => {
  const get = (route) => fetch(new URL(`.${route}`, base))
  const load = async (route) => {
    const response = await get(route)
    assertEqual(response.status, 200, `status of ${route}`)
    return { type: response.headers.get('content-type') ?? '', bytes: Buffer.from(await response.arrayBuffer()) }
  }

  await t.check('a chat preview says the name once and the role once', async () => {
    const site = await open({ javaScriptEnabled: false })
    try {
      for (const route of ['/', '/versions']) {
        await site.goto(route)
        const { meta } = await head(site.page)
        // What a chat writes under the card: title, description and domain.
        const written = `${meta['property=og:title'][0]} ${meta['property=og:description'][0]}`
        assertEqual([written.match(/Ilmar Lopez/g)?.length, written.match(/Senior Software Engineer/g)?.length ?? 0], [1, route === '/' ? 1 : 0], `${route}: times said`)
        assertEqual(await site.page.locator('meta[property="og:site_name"]').count(), 0, `${route}: site name`)
      }
    } finally {
      await site.close()
    }
  })

  for (const javaScriptEnabled of [false, true]) {
    await t.check(`the home has one of each tag, ${javaScriptEnabled ? 'and keeps them after hydration' : 'without JavaScript'}`, async () => {
      const site = await open({ javaScriptEnabled })
      try {
        await site.goto('/')
        // Work hydrates when it is about to be seen: bring it in, so the client head has run.
        if (javaScriptEnabled) {
          await site.page.locator('#work').scrollIntoViewIfNeeded()
          await site.page.waitForTimeout(800)
        }
        const found = await head(site.page)
        const s = soft()
        s.equal(found.title, TITLE, 'title')
        s.equal(found.canonical, [`${ORIGIN}/`], 'canonical')
        for (const [key, value] of Object.entries(META)) s.equal(found.meta[key], [value], key)
        s.equal(found.people.length, 2, 'JSON-LD blocks')
        s.done()
      } finally {
        await site.close()
      }
    })
  }

  await t.check('AC-169 the site has its name, and its icon is the monogram in every size a result or a phone asks for', async () => {
    const site = await open({ javaScriptEnabled: false })
    try {
      await site.goto('/')
      const found = await head(site.page)
      const s = soft()
      s.equal(JSON.parse(found.people[1]), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Ilmar Lopez', alternateName: 'Ilmar López', url: `${ORIGIN}/` }, 'the site')
      s.equal(
        await site.page.evaluate(() => [...document.querySelectorAll('link[rel=icon], link[rel=apple-touch-icon]')].map((link) => link.getAttribute('href'))),
        ['/favicon.ico', '/favicon.svg', '/apple-touch-icon.png'],
        'the icons of the page',
      )
      const ico = Buffer.from(await (await get('/favicon.ico')).arrayBuffer())
      s.equal([0, 1, 2].map((i) => ico.readUInt8(6 + 16 * i)), [16, 32, 48], 'sizes in favicon.ico')
      const apple = Buffer.from(await (await get('/apple-touch-icon.png')).arrayBuffer())
      s.equal([apple.readUInt32BE(16), apple.readUInt32BE(20)], [180, 180], 'apple-touch-icon.png')
      s.equal((await get('/favicon.svg')).headers.get('content-type'), 'image/svg+xml', 'type of favicon.svg')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('the person parses and says what the page says', async () => {
    const site = await open({ javaScriptEnabled: false })
    try {
      const response = await site.goto('/')
      const person = JSON.parse((await head(site.page)).people[0])
      const onPage = await site.page.evaluate(() => ({
        links: [...document.querySelectorAll('a[href^="http"]')].map((a) => a.getAttribute('href')),
        mail: document.querySelector('a[href^="mailto:"]')?.getAttribute('href'),
        text: document.querySelector('main').textContent,
      }))
      assertEqual(person, {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: 'Ilmar Lopez',
        alternateName: 'Ilmar López',
        jobTitle: 'Senior Software Engineer',
        worksFor: { '@type': 'Organization', name: 'Stori' },
        url: `${ORIGIN}/`,
        image: `${ORIGIN}/img/hero/me_v3-code.webp`,
        sameAs: ['https://github.com/IlmarLopez', 'https://www.linkedin.com/in/ilmarlopez', 'https://dev.to/ilmarlopez', 'https://codepen.io/ilmarlopez'],
        email: 'me@ilmarlopez.com',
        contactPoint: { '@type': 'ContactPoint', contactType: 'professional inquiries', url: 'https://wa.me/526647291355', availableLanguage: ['es', 'en'] },
        knowsLanguage: ['es', 'en'],
        alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidad Tecnológica de Tijuana' },
      }, 'the person')
      const s = soft()
      for (const link of person.sameAs) s.ok(onPage.links.includes(link), `${link} is not linked from the page`)
      s.equal(onPage.mail, `mailto:${person.email}`, 'the mail link')
      s.ok(onPage.links.includes(person.contactPoint.url), 'the WhatsApp of the contact point is not linked from the page')
      const named = [...(await response.text()).matchAll(/<a [^>]*aria-label="([^"]*WhatsApp[^"]*)"/g)].map((match) => match[1])
      s.equal(named, ['Send on WhatsApp to Ilmar Lopez', 'WhatsApp: write to Ilmar Lopez'], 'AC-168 the names of the two WhatsApp links')
      s.ok(onPage.text.includes(person.worksFor.name) && onPage.text.includes(person.alumniOf.name), 'employer and school are on the page')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('/versions says it is itself, and carries no person', async () => {
    const site = await open({ javaScriptEnabled: false })
    try {
      await site.goto('/versions')
      const found = await head(site.page)
      const title = 'Versions, Ilmar Lopez'
      const description = 'Every edition of this portfolio: Version 2, the current site, and Version 1, archived.'
      const own = { ...META, 'name=description': description, 'property=og:title': title, 'property=og:description': description, 'property=og:url': `${ORIGIN}/versions`, 'name=twitter:title': title, 'name=twitter:description': description }
      const s = soft()
      s.equal(found.title, title, 'title')
      s.equal(found.canonical, [`${ORIGIN}/versions`], 'canonical')
      for (const [key, value] of Object.entries(own)) s.equal(found.meta[key], [value], key)
      s.equal(found.people.length, 0, 'JSON-LD blocks')
      s.done()
    } finally {
      await site.close()
    }
  })

  await t.check('the card is a 1200×630 PNG under 600 KB, and the photograph answers, both without metadata', async () => {
    const card = await load('/og.png')
    const photo = await load('/img/hero/me_v3-code.webp')
    const s = soft()
    s.equal([card.type, photo.type], ['image/png', 'image/webp'], 'content types')
    s.equal([card.bytes.readUInt32BE(16), card.bytes.readUInt32BE(20)], [1200, 630], 'size of the card')
    s.ok(card.bytes.length < 600_000, `the card weighs ${card.bytes.length} bytes: chat apps skip large previews`)
    for (const [name, file] of [['card', card], ['photograph', photo]]) s.equal(chunks(file.bytes).filter((chunk) => METADATA.includes(chunk)), [], `metadata in the ${name}`)
    s.done()
  })

  await t.check('the sitemap lists the canonical addresses, and robots.txt points to it', async () => {
    const sitemap = await load('/sitemap.xml')
    const robots = await load('/robots.txt')
    const s = soft()
    s.ok(sitemap.type.includes('xml'), `sitemap content type: ${sitemap.type}`)
    s.equal([...sitemap.bytes.toString().matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]), [`${ORIGIN}/`, `${ORIGIN}/versions`], 'locations')
    const lines = robots.bytes.toString().split('\n').map((line) => line.trim())
    s.ok(lines.includes(`Sitemap: ${ORIGIN}/sitemap.xml`), 'robots.txt has no Sitemap line')
    s.ok(!lines.some((line) => /^disallow:\s*\S/i.test(line)), 'robots.txt blocks a path')
    s.done()
  })

  await t.check('an unknown address does not claim to be the home', async () => {
    const response = await get('/no-such-page')
    const html = await response.text()
    assertEqual(response.status, 404, 'status')
    assertOk(!/rel="canonical"|application\/ld\+json|og:url/.test(html), '404.html carries the home metadata')
  })
})
