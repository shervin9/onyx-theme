import type { Metadata } from 'next'

import { getServerSideURL, type SiteIdentity } from '@onyx/core/shared'

/** کارت اشتراک‌گذاری پیش‌فرض فروشگاه؛ هر صفحه فقط تفاوتش را می‌دهد */
export const mergeOpenGraph = (
  site: SiteIdentity,
  og?: Partial<Metadata['openGraph']>,
): Metadata['openGraph'] => ({
  description: site.description,
  locale: 'fa_IR',
  siteName: site.name,
  title: site.name,
  type: 'website',
  ...og,
  images: og?.images ?? [
    {
      alt: site.title,
      height: 630,
      url: `${getServerSideURL()}${site.assets.ogImage}`,
      width: 1200,
    },
  ],
})
