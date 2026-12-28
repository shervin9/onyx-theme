import type { Page, Product } from '@/payload-types'

import { productInStock } from '@/components/product/data'
import { getCategories } from '@/lib/categories'
import { categoryHref } from '@/lib/categoryHref'
import { cached, onyx } from '@/lib/onyx'
import { getSeoSettings, storeSeo } from '@/lib/seo'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getPricing } from '@onyx/core/shared'
import { llmsTxt } from '@onyx/sdk/seo'

export const dynamic = 'force-dynamic'

/** معرفی فروشگاه برای دستیارهای هوش مصنوعی؛ در «سئو و هوش مصنوعی» پنل خاموش می‌شود */
export async function GET() {
  const settings = await getSeoSettings()
  if (settings.llmsTxt === false) return new Response('Not found', { status: 404 })

  const published = { _status: { equals: 'published' } } as const
  const [shop, categories, products, pages] = await Promise.all([
    getCachedGlobal('shop-settings')(),
    getCategories(),
    onyx.data.find<Product>(
      'products',
      {
        depth: 1,
        limit: 200,
        pagination: false,
        populate: { variants: { inventory: true, priceInIRT: true } },
        select: {
          compareAtPrice: true,
          enableVariants: true,
          inventory: true,
          priceInIRT: true,
          slug: true,
          title: true,
          variants: true,
        },
        sort: '-createdAt',
        where: published,
      },
      cached('products', 'variants'),
    ),
    onyx.data.find<Page>(
      'pages',
      { depth: 0, limit: 50, pagination: false, select: { slug: true, title: true }, where: published },
      cached('pages'),
    ),
  ])

  const text = llmsTxt({
    categories: categories.map((c) => ({ path: categoryHref(c), title: c.title })),
    facts: [
      'زبان سایت فارسی و قیمت‌ها به تومان است. ارسال به سراسر ایران.',
      ...(shop?.freeShippingThreshold
        ? [`ارسال رایگان برای خرید بالای ${shop.freeShippingThreshold.toLocaleString('en-US')} تومان.`]
        : []),
      ...(settings.returnDays ? [`مهلت بازگشت کالا: ${settings.returnDays} روز.`] : []),
      'فهرست کامل محصولات در sitemap.xml است و هر محصول با پسوند .md متن ساده دارد.',
    ],
    pages: pages.docs.filter((p) => p.slug !== 'home').map((p) => ({ path: `/${p.slug}`, title: p.title })),
    products: products.docs.map((p) => ({
      inStock: productInStock(p),
      path: `/products/${p.slug}`,
      price: getPricing(p).price,
      title: p.title,
    })),
    store: await storeSeo(settings),
  })
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
