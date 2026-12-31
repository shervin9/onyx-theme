import { securityHeaders } from '@onyx/core/security-headers'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

import { redirects } from './redirects'
import { CATALOG_COOKIE } from './src/lib/catalogCookie'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/** بک‌اند همین فروشگاه (apps/engine)؛ روی سرور آدرس داخلی کانتینر */
const ENGINE = (process.env.ONYX_API_URL || 'http://localhost:3100').replace(/\/+$/, '')

/** پارامترهای نشانی فهرست محصولات (components/listing/params.ts) */
const LISTING_PARAMS = ['q', 'category', 'car', 'brand', 'min', 'max', 'inStock', 'sort', 'page']

/** عضو کاتالوگ (محصولات ویژه) همان نشانی‌ها را از app/(app)/member-view می‌گیرد؛ بقیه صفحهٔ کش‌شدهٔ عمومی را */
const member = (source: string, destination = source, has: { type: 'query'; key: string }[] = []) => ({
  source,
  has: [{ type: 'cookie' as const, key: CATALOG_COOKIE }, ...has],
  destination: `/member-view${destination === '/' ? '' : destination}`,
})

/**
 * فرانت فروشگاه: فقط UI. داده از @onyx/sdk می‌آید و هر مسیری که مال بک‌اند است
 * (/api، پنل /admin و فایل‌های پنل زیر /_onyx) به engine فرستاده می‌شود؛ پس روی هر دامنه‌ای،
 * حتی localhost، سایت و پنل و کوکی ورود روی یک نشانی کار می‌کنند. روی سرور Caddy این مسیرها را
 * مستقیم به engine می‌دهد و این rewriteها فقط پشتیبان‌اند.
 */
const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  images: {
    localPatterns: [{ pathname: '/api/media/file/**' }, { pathname: '/brand/**' }, { pathname: '/banners/**' }],
    qualities: [90, 100],
  },
  reactStrictMode: true,
  // کش صفحه‌ها فقط در حافظه (با سقف): آدرس‌های ساختگی دیسک سرور را پر نمی‌کنند و هر استقرار از نو می‌سازد
  cacheMaxMemorySize: 64 * 1024 * 1024,
  experimental: { isrFlushToDisk: false },
  redirects,
  // صفحهٔ عمومی روی سرور کش می‌شود، نه در مرورگر یا CDN: ویرایش پنل (قیمت، موجودی) باید در بازدید بعدی
  // دیده شود. مسیرهای شخصی همان no-store پیش‌فرض Next را نگه می‌دارند.
  async headers() {
    return [
      securityHeaders,
      {
        source: '/((?!_next/|next/|api/|admin|_onyx/|account|orders|checkout|cart|login|create-account|forgot-password|find-order|logout|r/|p/|brand/|banners/|.*\\.[a-z0-9]+$).*)',
        headers: [{ key: 'Cache-Control', value: 'private, no-cache' }],
      },
    ]
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/api/:path*', destination: `${ENGINE}/api/:path*` },
        { source: '/admin', destination: `${ENGINE}/admin` },
        { source: '/admin/:path*', destination: `${ENGINE}/admin/:path*` },
        { source: '/_onyx/:path*', destination: `${ENGINE}/_onyx/:path*` },
        ...LISTING_PARAMS.map((key) => member('/shop', '/shop/filtered', [{ type: 'query', key }])),
        // /shop بدون پارامتر یک صفحهٔ کش‌شده است؛ فقط پارامترهای فهرست آن را پویا می‌کنند (utm و مانند آن نه)
        ...LISTING_PARAMS.map((key) => ({
          source: '/shop',
          has: [{ type: 'query' as const, key }],
          destination: '/shop/filtered',
        })),
        { source: '/products/:slug(.+)\\.md', destination: '/md/:slug' },
        // فایل مالکیت IndexNow (کلید ۳۲ رقمی شانزده‌شانزدهی)
        { source: '/:key([0-9a-f]{32})\\.txt', destination: `${ENGINE}/api/seo/indexnow/:key` },
        ...['/', '/shop', '/categories', '/search'].map((path) => member(path)),
        ...['/products/:slug', '/category/:slug', '/campaign/:slug'].map((path) => member(path)),
      ],
      // صفحه‌های پنل: بعد از مسیرهای ثابت مثل /cart و /login
      afterFiles: [member('/:slug((?!member-view$)[^/]+)', '/:slug')],
    }
  },
  transpilePackages: ['@onyx/*', '@onyx-store/*'],
  outputFileTracingRoot: dirname,
  turbopack: { root: dirname },
}

export default nextConfig
