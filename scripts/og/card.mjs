// Draws public/og.png, the card a shared link shows. Run after `npm run generate`: node scripts/og/card.mjs
// It draws on top of the built home, so the card uses the site's own fonts and tokens. Only the name and the
// photograph: a chat preview writes the role, the description and the domain under the image.
import fs from 'node:fs'
import { chromium } from 'playwright'
import { startServer } from '../verify/lib/serve.mjs'

// The same cut-out About draws from.
const photo = `data:image/webp;base64,${fs.readFileSync('public/img/hero/me_v3-cut.webp').toString('base64')}`

const server = await startServer()
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto(server.base, { waitUntil: 'networkidle' })
  await page.evaluate(async (photo) => {
    await document.fonts.load('700 100px "Rethink Sans"')
    // The disc in the accent keeps the black shirt apart from the graphite; the oval, the same as on the page, takes
    // away the straight cuts of the frame.
    document.body.innerHTML = `
      <div style="position:fixed;inset:0;overflow:hidden;background:var(--color-field);color:var(--color-field-ink)">
        <div style="position:absolute;right:66px;top:96px;width:450px;height:450px;border-radius:50%;background:var(--color-accent)"></div>
        <img src="${photo}" alt="" style="position:absolute;right:27px;bottom:0;width:528px;height:660px;mask:radial-gradient(ellipse 39% 59.2% at 50% 42.4%, #000 80%, transparent 100%)">
        <p style="position:absolute;left:80px;top:50%;translate:0 -50%;margin:0;font:700 184px/.94 var(--font-display);letter-spacing:-.03em">Ilmar<br>Lopez<span style="color:var(--color-accent)">.</span></p>
      </div>`
    await document.querySelector('img').decode()
  }, photo)
  await page.waitForTimeout(200)
  await page.screenshot({ path: 'public/og.png' })
} finally {
  await browser.close()
  await server.close()
}
