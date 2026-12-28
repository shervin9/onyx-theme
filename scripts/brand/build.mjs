import { createRequire } from 'module'
import fs from 'fs'

/**
 * آیکون‌های قالب پایه، بدون فایل ورودی: نماد ساده (کیسهٔ خرید) سفید روی رنگ برند از src/site.config.ts.
 * اجرا: pnpm brand
 *
 * فروشگاه با برند خودش این اسکریپت را با نسخهٔ خودش عوض می‌کند (نمونه‌ها: docs/NEW-STORE.md).
 *
 * خروجی: public/brand/* (آیکون‌های اپ)، favicon.ico و public/og.png
 */
const root = new URL('../../', import.meta.url).pathname
const require = createRequire(root + 'package.json')
const sharp = require('sharp')
const { siteConfig } = await import(root + 'src/site.config.ts')
const { brand: BRAND, ink: INK } = siteConfig.colors
const OUT = root + 'public/brand'
fs.mkdirSync(OUT, { recursive: true })

/** نماد در شبکهٔ ۶۴×۶۴: بدنهٔ کیسه و دسته */
const glyph = (color) =>
  `<g fill="none" stroke="${color}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">` +
  `<path d="M14 22h36l-3 30a4 4 0 0 1-4 3.6H21a4 4 0 0 1-4-3.6z"/>` +
  `<path d="M24 26v-6a8 8 0 0 1 16 0v6"/></g>`

/** آیکون مربعی: نماد سفید روی رنگ برند */
const appIcon = (size, { radius = 0.22, pad = 0.2 } = {}) => {
  const inner = size * (1 - pad * 2)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <rect width="${size}" height="${size}" rx="${size * radius}" fill="${BRAND}"/>
    <g transform="translate(${size * pad} ${size * pad}) scale(${inner / 64})">${glyph('#ffffff')}</g>
  </svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

const icon1024 = await appIcon(1024)
fs.writeFileSync(`${OUT}/app-icon-1024.png`, icon1024)
fs.writeFileSync(`${OUT}/app-icon.png`, await appIcon(256))
await sharp(icon1024).resize(192).toFile(`${OUT}/icon-192.png`)
await sharp(icon1024).resize(512).toFile(`${OUT}/icon-512.png`)

// favicon.ico: یک تصویر PNG ۴۸×۴۸ داخل قالب ICO
const fav = await appIcon(48, { pad: 0.14, radius: 0.18 })
const header = Buffer.alloc(22)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(1, 4)
header.writeUInt8(48, 6)
header.writeUInt8(48, 7)
// ICONDIR (۶ بایت) + یک ICONDIRENTRY (۱۶ بایت): planes، bpp، اندازه و آفست داده
header.writeUInt16LE(1, 10)
header.writeUInt16LE(32, 12)
header.writeUInt32LE(fav.length, 14)
header.writeUInt32LE(22, 18)
fs.writeFileSync(root + 'public/favicon.ico', Buffer.concat([header, fav]))

// تصویر OG: زمینهٔ تیره و نماد روشن در میانه (متن ندارد تا به فونت سیستم وابسته نباشد)
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="${INK}"/>
  <g transform="translate(450 165) scale(4.6875)">${glyph('#ffffff')}</g>
</svg>`
await sharp(Buffer.from(og)).png().toFile(root + 'public/og.png')

console.log('brand kit → public/brand, src/app icons, public/og.png')
