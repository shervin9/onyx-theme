import type { Media, Product, Variant } from '@/payload-types'

import { relationId } from '@onyx/core/shared'

/** فیلدهای لازم برای کارت محصول (ProductGridItem)؛ همهٔ کوئری‌های فهرست محصول از همین استفاده کنند */
export const PRODUCT_CARD_SELECT = {
  compareAtPrice: true,
  enableVariants: true,
  fitment: true,
  gallery: true,
  inventory: true,
  manufacturer: true,
  priceInIRT: true,
  slug: true,
  title: true,
  variants: true,
} as const

export type ProductCard = Pick<Product, 'id' | keyof typeof PRODUCT_CARD_SELECT>

/**
 * فقط داده‌ای که کارت نشان می‌دهد. ریل‌ها کامپوننت مرورگرند و هرچه به آن‌ها داده شود در HTML صفحه
 * می‌نشیند؛ سند کامل (معرفی، گالری، سئو) صفحهٔ اصلی را چند برابر سنگین می‌کرد.
 */
export const toCard = (
  product: Partial<Product> & { id: number },
): Partial<Product> & { id: number } => {
  const first = product.gallery?.[0]?.image
  return {
    compareAtPrice: product.compareAtPrice,
    enableVariants: product.enableVariants,
    fitment: product.fitment
      ? {
          universal: product.fitment.universal,
          vehicles: product.fitment.vehicles?.map((v) => relationId(v) as number),
        }
      : undefined,
    gallery:
      first && typeof first === 'object'
        ? [
            {
              image: {
                alt: first.alt,
                height: first.height,
                id: first.id,
                url: first.url,
                width: first.width,
              } as Media,
            },
          ]
        : [],
    id: product.id,
    inventory: product.inventory,
    manufacturer: product.manufacturer,
    priceInIRT: product.priceInIRT,
    slug: product.slug,
    title: product.title,
    // از تنوع‌ها فقط قیمت (ارزان‌ترین و «از …») و موجودی لازم است
    ...(product.enableVariants
      ? {
          variants: {
            docs: (product.variants?.docs ?? []).flatMap((v) =>
              typeof v === 'object' ? [{ id: v.id, inventory: v.inventory, priceInIRT: v.priceInIRT } as Variant] : [],
            ),
          },
        }
      : {}),
  }
}
