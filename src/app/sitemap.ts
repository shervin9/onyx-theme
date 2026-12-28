import type { MetadataRoute } from 'next'

import { activeCampaignWhere } from '@/components/campaign/data'
import { cached, onyx } from '@/lib/onyx'
import { getServerSideURL } from '@onyx/core/shared'

type Entry = { slug?: string | null; updatedAt: string }

export const revalidate = 3600

/** نقشهٔ سایت: صفحه‌های ثابت، صفحه‌ها، دسته‌ها و محصولات منتشرشده و کمپین‌های فعال */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = getServerSideURL()
  const published = { _status: { equals: 'published' } } as const
  const [pages, products, campaigns, categories] = await Promise.all([
    onyx.data.find<Entry>(
      'pages',
      {
        depth: 0,
        limit: 1000,
        pagination: false,
        select: { slug: true, updatedAt: true },
        where: published,
      },
      cached('pages', 'products'),
    ),
    onyx.data.find<Entry>(
      'products',
      {
        depth: 0,
        limit: 10_000,
        pagination: false,
        select: { slug: true, updatedAt: true },
        where: published,
      },
      cached('pages', 'products'),
    ),
    onyx.data.find<Entry>(
      'campaigns',
      {
        depth: 0,
        limit: 100,
        pagination: false,
        select: { slug: true, updatedAt: true },
        where: activeCampaignWhere(),
      },
      cached('campaigns'),
    ),
    onyx.data.find<Entry>(
      'categories',
      { depth: 0, limit: 1000, pagination: false, select: { slug: true, updatedAt: true } },
      cached('categories'),
    ),
  ])

  const entries: MetadataRoute.Sitemap = [
    ...['/shop', '/categories'].map((path) => ({ url: `${url}${path}` })),
    ...pages.docs.map((p) => ({
      lastModified: p.updatedAt,
      url: p.slug === 'home' ? url : `${url}/${p.slug}`,
    })),
    ...categories.docs
      .filter((c) => c.slug)
      .map((c) => ({ lastModified: c.updatedAt, url: `${url}/category/${c.slug}` })),
    ...products.docs.map((p) => ({ lastModified: p.updatedAt, url: `${url}/products/${p.slug}` })),
    ...campaigns.docs.map((c) => ({ lastModified: c.updatedAt, url: `${url}/campaign/${c.slug}` })),
  ]
  // نویسهٔ فارسی در نشانی نقشهٔ سایت باید کدشده باشد
  return entries.map((entry) => ({ ...entry, url: encodeURI(entry.url) }))
}
