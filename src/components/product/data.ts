import type { Category, Media, Product, Variant } from '@/payload-types'

import type { ProductReviews, Where } from '@onyx/sdk'
import { draftMode } from 'next/headers'
import { cache } from 'react'

import { toCard } from '@/lib/products'
import { cached, onyx, onyxAsUser } from '@/lib/onyx'

import { categoryHref } from '@/lib/categoryHref'
import { originalityLabels, relationId } from '@onyx/core/shared'
import type { ProductSeo } from '@onyx/sdk/seo'

import { plainText } from './features'

/** محصول با slug (در حالت پیش‌نمایش، پیش‌نویس هم)؛ با cache بین generateMetadata و صفحه یک بار اجرا می‌شود */
export const getProductBySlug = cache(async (slug: string) => {
  const { isEnabled: draft } = await draftMode()
  // پیش‌نمایش با کوکی مدیر و بدون کش؛ حالت عادی کش‌شده
  const client = draft ? await onyxAsUser() : onyx
  const result = await client.data.find<Product>(
    'products',
    {
      depth: 3,
      draft,
      limit: 1,
      pagination: false,
      populate: { variants: { inventory: true, options: true, priceInIRT: true, title: true } },
      where: {
        and: [{ slug: { equals: slug } }, ...(draft ? [] : [{ _status: { equals: 'published' } }])],
      },
    },
    draft
      ? { cache: 'no-store' }
      : cached('products', 'variants', 'media', 'categories', 'vehicles'),
  )
  return result.docs[0] ?? null
})

/** نظرهای تأییدشده (صفحهٔ اول)؛ خطا صفحهٔ محصول را خراب نمی‌کند */
export const getProductReviews = cache((productId: number) =>
  onyx.reviews.list(productId, 1, cached('reviews', 'products')).catch(() => null),
)

/** فروشگاه درگاه قسطی روشن دارد؟ (پذیرفته شدن هر مبلغ را مرورگر می‌پرسد) */
export const hasInstalment = cache(() =>
  onyx.site(cached('global_integrations', 'global_shop-settings')).then(
    ({ paymentMethods }) => paymentMethods.some((m) => m.instalment),
    () => false,
  ),
)

const RAIL_LIMIT = 12

/** محصولات منتشرشده برای ریل‌های صفحهٔ محصول */
export const findRailProducts = async (where: Where) => {
  const { docs } = await onyx.data.find<Product>(
    'products',
    {
      depth: 1,
      limit: RAIL_LIMIT,
      pagination: false,
      sort: '-createdAt',
      where: { and: [{ _status: { equals: 'published' } }, where] },
    },
    cached('products', 'media'),
  )
  return docs.map(toCard)
}

/** تصاویر populate‌شدهٔ گالری */
export const productImages = (product: Product) =>
  product.gallery
    ?.map((item) => item.image)
    .filter((image): image is Media => typeof image === 'object' && image !== null) ?? []

/** موجودی دارد؟ (برای محصول تنوع‌دار، حداقل یک تنوع موجود) */
export const productInStock = (product: Product) =>
  product.enableVariants
    ? Boolean(product.variants?.docs?.some((v) => typeof v === 'object' && (v.inventory ?? 0) > 0))
    : (product.inventory ?? 0) > 0

/** دستهٔ اصلی محصول (اولین دستهٔ انتخابی) */
export const mainCategory = (product: Product) =>
  product.categories?.find((c): c is Category => typeof c === 'object' && c !== null)

/** مسیر صفحهٔ محصول برای راهنمای بالای صفحه و دادهٔ ساختاریافته */
export const productTrail = (product: Product) => {
  const category = mainCategory(product)
  return [
    { href: '/', label: 'خانه' },
    { href: '/shop', label: 'فروشگاه' },
    ...(category ? [{ href: categoryHref(category), label: category.title }] : []),
    { label: product.title },
  ]
}

/** محصول به شکلی که سازنده‌های `@onyx/sdk/seo` می‌خواهند (schema.org و نسخهٔ Markdown) */
export const productSeo = (product: Product, reviews?: null | ProductReviews): ProductSeo => {
  const variants = product.enableVariants
    ? (product.variants?.docs ?? []).filter(
        (v): v is Variant => typeof v === 'object' && v !== null,
      )
    : []
  /** عکس‌های مخصوص یک گزینه (مثلاً رنگ) */
  const imagesOf = (optionIds: unknown[]) =>
    (product.gallery ?? [])
      .filter((g) => g.variantOption && optionIds.includes(relationId(g.variantOption)))
      .map((g) => (typeof g.image === 'object' ? g.image?.url : undefined))
      .filter((url): url is string => Boolean(url))

  return {
    brand: product.manufacturer,
    category: mainCategory(product)?.title,
    compareAt: product.compareAtPrice,
    description: plainText(product.description, 5000) || product.meta?.description,
    id: product.id,
    images: productImages(product)
      .map((image) => image.url)
      .filter((url): url is string => Boolean(url)),
    inStock: productInStock(product),
    name: product.title,
    path: `/products/${product.slug}`,
    price: product.priceInIRT,
    reviews,
    sku: product.sku,
    specs: [
      ...(product.originality
        ? [{ title: 'اصالت', value: originalityLabels[product.originality] ?? '' }]
        : []),
      ...(product.warranty ? [{ title: 'گارانتی', value: product.warranty }] : []),
      ...(product.specs ?? []).map(({ title, value }) => ({ title, value })),
    ],
    variants: variants.map((variant) => {
      const options = (variant.options ?? []).filter((o) => typeof o === 'object' && o !== null)
      return {
        id: variant.id,
        images: imagesOf(options.map((o) => o.id)),
        inStock: (variant.inventory ?? 0) > 0,
        options: options.map((o) => ({
          label: o.label,
          type:
            (product.variantTypes ?? []).flatMap((t) =>
              typeof t === 'object' && t !== null && t.id === relationId(o.variantType)
                ? [t.label]
                : [],
            )[0] ?? 'مدل',
        })),
        price: variant.priceInIRT,
      }
    }),
  }
}
