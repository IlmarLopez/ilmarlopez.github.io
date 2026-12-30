// Draws public/img/hero/me_v3-code.webp, the square photo search engines are given for the person (JSON-LD).
// Run after `npm run generate`: node scripts/og/photo.mjs
// The portrait is the one About writes with code on a dark page, drawn large so the letters stay sharp.
import { writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { startServer } from '../verify/lib/serve.mjs'

const server = await startServer()
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1600 }, deviceScaleFactor: 2, colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto(`${server.base}/#about`)
  const art = page.locator('[data-portrait]').first()
  await art.locator('canvas').first().waitFor()
  // The drawing arrives after its photograph and fonts, and is drawn again for a new size.
  await page.waitForTimeout(2000)
  await art.evaluate((element) => { element.querySelector('canvas').parentElement.style.cssText += ';position:fixed;left:0;top:0;width:800px;height:1000px;max-width:none;max-height:none' })
  await page.waitForTimeout(3000)
  const webp = await art.evaluate(async (element) => {
    const portrait = element.querySelector('canvas')
    const square = Object.assign(document.createElement('canvas'), { width: 1200, height: 1200 })
    const context = square.getContext('2d')
    context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-field')
    context.fillRect(0, 0, 1200, 1200)
    // `lighten` drops the portrait's own dark ground. The head stays inside the circle a round crop keeps.
    context.globalCompositeOperation = 'lighten'
    context.drawImage(portrait, 84, 70, 1032, 1290)
    return square.toDataURL('image/webp', 0.9)
  })
  await writeFile('public/img/hero/me_v3-code.webp', Buffer.from(webp.split(',')[1], 'base64'))
} finally {
  await browser.close()
  await server.close()
}
