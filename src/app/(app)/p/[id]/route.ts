import type { Product } from '@/payload-types'

import { onyxAsUser } from '@/lib/onyx'

/** لینک کوتاه پیامک: ‎/p/<شناسه>‎ ← صفحهٔ محصول. با کوکی کاربر، تا محصول ویژهٔ اعضا هم باز شود */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = /^\d{1,9}$/.test(id)
    ? await (await onyxAsUser()).data
        .findByID<Product>('products', id, { depth: 0, select: { slug: true } }, { cache: 'no-store' })
        .catch(() => null)
    : null
  const variant = new URL(req.url).searchParams.get('variant')
  const query = variant && /^\d+$/.test(variant) ? `?variant=${variant}` : ''
  // Location نسبی: پشت پروکسی، req.url نشانی داخلی کانتینر است
  return new Response(null, {
    headers: {
      'Cache-Control': 'no-store',
      Location: product?.slug ? `/products/${encodeURIComponent(product.slug)}${query}` : '/shop',
    },
    status: 302,
  })
}
