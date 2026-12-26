// Draws public/favicon.ico (16, 32 and 48 px) and public/apple-touch-icon.png (180 px) from public/favicon.svg.
// Run from the repository root: node scripts/og/icon.mjs
import fs from 'node:fs'
import { chromium } from 'playwright'

const svg = fs.readFileSync('public/favicon.svg', 'utf8')
const browser = await chromium.launch()
const page = await browser.newPage()

async function draw(size, markup) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${markup}`)
  return page.screenshot({ omitBackground: true })
}

// An ICO is a directory followed by the images, which may be PNG files as they are.
const sizes = [16, 32, 48]
const images = []
for (const size of sizes) images.push(await draw(size, svg))
const header = Buffer.alloc(6 + 16 * sizes.length)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(sizes.length, 4)
let offset = header.length
sizes.forEach((size, i) => {
  const at = 6 + 16 * i
  header.writeUInt8(size, at)
  header.writeUInt8(size, at + 1)
  header.writeUInt16LE(1, at + 4)
  header.writeUInt16LE(32, at + 6)
  header.writeUInt32LE(images[i].length, at + 8)
  header.writeUInt32LE(offset, at + 12)
  offset += images[i].length
})
fs.writeFileSync('public/favicon.ico', Buffer.concat([header, ...images]))
// iOS rounds the corners itself, so its icon fills the whole square.
fs.writeFileSync('public/apple-touch-icon.png', await draw(180, svg.replace(' rx="14"', '')))
await browser.close()
