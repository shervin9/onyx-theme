import type { MetadataRoute } from 'next'

import { siteConfig } from '@/site.config'
import { getSite } from '@/lib/site'

/** نصب روی صفحهٔ اصلی گوشی (PWA) */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { locale } = siteConfig
  const { assets, color, name, shortName, tagline } = await getSite()
  return {
    background_color: '#ffffff',
    description: tagline,
    dir: locale.dir,
    display: 'standalone',
    icons: [
      { sizes: '192x192', src: assets.icon192, type: 'image/png' },
      { sizes: '512x512', src: assets.icon512, type: 'image/png' },
      { purpose: 'maskable', sizes: '1024x1024', src: assets.appIcon1024, type: 'image/png' },
    ],
    lang: locale.lang,
    name,
    short_name: shortName,
    start_url: '/',
    theme_color: color,
  }
}
