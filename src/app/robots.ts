import type { MetadataRoute } from 'next'

import { getSeoSettings } from '@/lib/seo'
import { getServerSideURL } from '@onyx/core/shared'
import { robotsRules } from '@onyx/sdk/seo'

/** robots.txt — باید در ریشهٔ app باشد (نه داخل گروه مسیر) تا Next آن را سرو کند */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { aiSearch, aiTraining } = await getSeoSettings()
  return {
    rules: robotsRules({
      aiSearch,
      aiTraining,
      disallow: ['/account', '/orders', '/cart', '/checkout', '/next/'],
    }),
    sitemap: `${getServerSideURL()}/sitemap.xml`,
  }
}
