import { getProductBySlug, getProductReviews, productSeo } from '@/components/product/data'
import { getSeoSettings, storeSeo } from '@/lib/seo'
import { productMarkdown, richTextToMarkdown } from '@onyx/sdk/seo'

export const dynamic = 'force-dynamic'

/** نسخهٔ متنی محصول برای دستیارها: ‎/products/<slug>.md‎ (rewrite در next.config) */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const settings = await getSeoSettings()
  const slug = decodeURIComponent((await params).slug)
  const product = settings.llmsTxt === false ? null : await getProductBySlug(slug)
  if (!product) return new Response('Not found', { status: 404 })

  const store = await storeSeo(settings)
  const text = productMarkdown(
    { ...productSeo(product, await getProductReviews(product.id)), body: richTextToMarkdown(product.description) },
    store,
  )
  return new Response(text, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      // نتیجهٔ جستجو باید خود صفحهٔ محصول باشد، نه این نسخه
      Link: `<${new URL(`/products/${product.slug}`, store.url).href}>; rel="canonical"`,
      'X-Robots-Tag': 'noindex',
    },
  })
}
