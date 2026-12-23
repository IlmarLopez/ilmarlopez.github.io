// AC-08 and AC-10: the old CV URL still works and unknown URLs answer 404.
// The rules live in public/_redirects, so any static host that reads that file serves them. A redirect declared
// only in netlify.toml once never fired on a deploy. It runs against dist/ and, with VERIFY_BASE, against a deploy.
import fs from 'node:fs'
import path from 'node:path'
import { main } from './lib/browser.mjs'
import { assertEqual, assertOk } from './lib/check.mjs'
import { DIST } from './lib/serve.mjs'

const OLD_CV = '/files/cv-en.pdf'
const NEW_CV = '/files/Ilmar-Lopez-CV.pdf'

/** The lines of a host config file in dist/, trimmed, without blanks or comments. */
const readDist = (name) =>
  fs
    .readFileSync(path.join(DIST, name), 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))

await main('redirects', async (t, { base }) => {
  const get = (route, options = {}) => fetch(new URL(`.${route}`, base), { redirect: 'manual', ...options })

  await t.check('dist/_redirects has the CV rule and no catch-all', () => {
    const rules = readDist('_redirects')
    assertOk(rules.some((line) => line.split(/\s+/).join(' ') === `${OLD_CV} ${NEW_CV} 301`), 'the CV rule is missing')
    assertOk(!rules.some((line) => line.startsWith('/* ')), 'the host serves 404.html on its own')
  })

  await t.check('dist/_headers caches the hashed assets for a year and has no rule for latest.json', () => {
    // The whole file is compared: a splat or a `!` line, which Netlify rejects, would not get through.
    const immutable = 'Cache-Control: public, max-age=31536000, immutable'
    const paths = ['/_nuxt/:file', '/_nuxt/fonts/:file', '/_nuxt/builds/meta/:file']
    assertEqual(readDist('_headers'), paths.flatMap((rule) => [rule, immutable]), 'the rules of dist/_headers')
  })

  await t.check(`${OLD_CV} answers 301 to ${NEW_CV}`, async () => {
    const response = await get(OLD_CV)
    assertEqual(response.status, 301, `status of ${OLD_CV}`)
    const location = new URL(response.headers.get('location') ?? '', base).pathname
    assertEqual(location, NEW_CV, `Location of ${OLD_CV}`)
  })

  await t.check(`${NEW_CV} answers 200 application/pdf`, async () => {
    const response = await get(NEW_CV)
    assertEqual(response.status, 200, `status of ${NEW_CV}`)
    assertEqual(response.headers.get('content-type')?.split(';')[0], 'application/pdf', `content-type of ${NEW_CV}`)
  })

  await t.check('an unknown URL answers 404 with an HTML page', async () => {
    const response = await get('/this-page-does-not-exist')
    assertEqual(response.status, 404, 'status of an unknown URL')
    assertOk((await response.text()).includes('<html'), 'the body of a 404 should be the prerendered 404.html')
  })
})
