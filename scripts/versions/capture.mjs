// The captures /versions shows, 1440×900 in light (RV-05). Run after `npm run generate`: node scripts/versions/capture.mjs
// Version 2 is the built home. Version 1 is only visited at its own address: nothing of it is changed.
import fs from 'node:fs'
import { chromium } from 'playwright'
import { startServer } from '../verify/lib/serve.mjs'

const server = await startServer()
const browser = await chromium.launch()
/** The browser does the encoding, so nothing else is needed. */
async function webp(png) {
  const page = await browser.newPage()
  const url = await page.evaluate(async (data) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height })
    canvas.getContext('2d').drawImage(image, 0, 0)
    return canvas.toDataURL('image/webp', 0.9)
  }, png)
  await page.close()
  return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')
}

try {
  for (const [id, url] of [['v2', server.base], ['v1', 'https://v1.ilmarlopez.com/']]) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' })
    await page.goto(url, { waitUntil: 'networkidle' })
    await page.waitForTimeout(2500)
    const png = (await page.screenshot()).toString('base64')
    await page.close()
    fs.writeFileSync(`public/img/versions/${id}.webp`, await webp(png))
  }
} finally {
  await browser.close()
  await server.close()
}
