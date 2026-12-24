// Draws public/og.png, the card a shared link shows. Run after `npm run generate`: node scripts/og/card.mjs
// It draws on top of the built home, so the card uses the site's own fonts and tokens. Only the name and the
// photograph: a chat preview writes the role, the description and the domain under the image.
import fs from 'node:fs'
import { chromium } from 'playwright'
import { startServer } from '../verify/lib/serve.mjs'

const data = (file) => `data:image/webp;base64,${fs.readFileSync(file).toString('base64')}`
const art = { photo: data('public/img/hero/me_v2.webp'), mask: data('scripts/og/me_v2-mask.webp') }

const server = await startServer()
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto(server.base, { waitUntil: 'networkidle' })
  await page.evaluate(async ({ photo, mask }) => {
    await document.fonts.load('700 100px "Rethink Sans"')
    // The photograph is opaque: the mask cuts the person out of the wall behind. A second layer fades the
    // left edge, where the frame of the selfie slices the shirt in a straight line.
    const cut = `url(${mask}) center/100% 100% no-repeat, linear-gradient(90deg, transparent, #000 16%)`
    document.body.innerHTML = `
      <div style="position:fixed;inset:0;background:var(--color-field);color:var(--color-field-ink)">
        <img src="${photo}" alt="" style="position:absolute;right:0;bottom:0;width:480px;height:600px;mask:${cut};mask-composite:intersect">
        <p style="position:absolute;left:80px;top:50%;translate:0 -50%;margin:0;font:700 184px/.94 var(--font-display);letter-spacing:-.03em">Ilmar<br>Lopez<span style="color:var(--color-accent)">.</span></p>
      </div>`
    await document.querySelector('img').decode()
  }, art)
  await page.waitForTimeout(200)
  await page.screenshot({ path: 'public/og.png' })
} finally {
  await browser.close()
  await server.close()
}
