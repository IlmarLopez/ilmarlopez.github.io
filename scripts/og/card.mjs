// Draws public/og.png, the card a shared link shows. Run after `npm run generate`: node scripts/og/card.mjs
// It draws on top of the built home, so the card uses the site's own fonts and tokens, and the portrait is the one
// About writes with code on a dark page. A chat preview writes the role, the description and the domain under it.
import { chromium } from 'playwright'
import { startServer } from '../verify/lib/serve.mjs'

const server = await startServer()
const browser = await chromium.launch()
try {
  const about = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 2, colorScheme: 'dark', reducedMotion: 'reduce' })
  await about.goto(`${server.base}/#about`)
  const canvas = about.locator('[data-portrait] canvas').first()
  await canvas.waitFor()
  // The drawing arrives after its photograph and fonts.
  await about.waitForTimeout(2500)
  const portrait = `data:image/png;base64,${(await canvas.screenshot()).toString('base64')}`

  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto(server.base, { waitUntil: 'networkidle' })
  await page.evaluate(async (portrait) => {
    await document.fonts.load('700 100px "Rethink Sans"')
    // `lighten` drops the portrait's own dark ground, which is deeper than the field.
    document.body.innerHTML = `
      <div style="position:fixed;inset:0;overflow:hidden;background:var(--color-field);color:var(--color-field-ink)">
        <img src="${portrait}" alt="" style="position:absolute;right:30px;top:15px;height:600px;mix-blend-mode:lighten">
        <div style="position:absolute;left:80px;top:50%;translate:0 -50%">
          <p style="margin:0;font:700 150px/.94 var(--font-display);letter-spacing:-.03em">Ilmar<br>Lopez<span style="color:var(--color-accent)">.</span></p>
          <p style="margin:36px 0 0;font:600 36px var(--font-display);color:var(--color-field-muted)">Go · Python · AWS</p>
        </div>
      </div>`
    await document.querySelector('img').decode()
  }, portrait)
  await page.waitForTimeout(200)
  await page.screenshot({ path: 'public/og.png' })
} finally {
  await browser.close()
  await server.close()
}
