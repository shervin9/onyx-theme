import type { Product, Vehicle } from '@/payload-types'
import type { Where } from '@onyx/sdk'

import { type CategoryLink, getCategories } from '@/lib/categories'
import { cached, onyx } from '@/lib/onyx'

import { type ListingParams, PAGE_SIZE } from './params'
import { normalizePersianText, toLatinDigits, toPersianDigits } from '@onyx/core/persian'
import { getPricing, inStock } from '@onyx/core/shared'
import { PRODUCT_CARD_SELECT, type ProductCard } from '@/lib/products'

export type ListingCategory = CategoryLink

export type ListingFacets = {
  brands: { count: number; name: string }[]
  categories: ListingCategory[]
  price: { max: number; min: number }
}

const PRICE_STEP = 10_000

/** قیمت تنوع‌دار از تنوع‌هایش می‌آید (getPricing)، نه از خود محصول */
const PRICE_SELECT = { compareAtPrice: true, enableVariants: true, priceInIRT: true, variants: true } as const

/** دسته‌ها، برندهای سازنده (با تعداد) و بازهٔ قیمت؛ کوچک است و چند دقیقه کش می‌شود. */
export const getFacets = async (): Promise<ListingFacets> => {
  const [categories, products] = await Promise.all([
    getCategories(),
    onyx.data.find<Pick<Product, 'id' | 'manufacturer' | keyof typeof PRICE_SELECT>>(
      'products',
      {
        depth: 1,
        pagination: false,
        populate: { variants: { priceInIRT: true } },
        select: { manufacturer: true, ...PRICE_SELECT },
        where: { _status: { equals: 'published' } },
      },
      cached('products', 'variants'),
    ),
  ])

  const counts = new Map<string, number>()
  const prices: number[] = []
  for (const p of products.docs) {
    if (p.manufacturer) counts.set(p.manufacturer, (counts.get(p.manufacturer) ?? 0) + 1)
    const { price } = getPricing(p)
    if (typeof price === 'number') prices.push(price)
  }

  const min = prices.length ? Math.min(...prices) : 0
  const max = prices.length ? Math.max(...prices) : PRICE_STEP

  return {
    brands: [...counts]
      .map(([name, count]) => ({ count, name }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'fa')),
    categories,
    price: {
      max: Math.ceil(max / PRICE_STEP) * PRICE_STEP,
      min: Math.floor(min / PRICE_STEP) * PRICE_STEP,
    },
  }
}

export type ListingProduct = ProductCard

export type ListingResult = {
  products: ListingProduct[]
  total: number
  vehicle?: { id: number; slug: string; title: string }
}

export const getListing = async (p: ListingParams): Promise<ListingResult> => {
  const vehicle = p.car
    ? (
        await onyx.data.find<Vehicle>(
          'vehicles',
          {
            depth: 0,
            limit: 1,
            pagination: false,
            select: { model: true, slug: true, title: true },
            where: { slug: { equals: p.car } },
          },
          cached('vehicles'),
        )
      ).docs.map((v) => ({ id: v.id, slug: v.slug ?? p.car!, title: v.title ?? v.model }))[0]
    : undefined

  const and: Where[] = [{ _status: { equals: 'published' } }]

  if (p.q) {
    // «۲۰۶» و «206»، و «کف‌پوش» و «کف پوش» یکی‌اند؛ like هر کلمه را جدا می‌جوید
    const q = normalizePersianText(p.q).replace(/[\s\u200c]+/g, ' ').trim()
    const forms = [...new Set([toLatinDigits(q), toPersianDigits(toLatinDigits(q))])]
    and.push({
      or: forms.flatMap((like) => [{ title: { like } }, { sku: { like } }, { manufacturer: { like } }]),
    })
  }
  if (p.category.length) and.push({ categories: { in: p.category.map(Number) } })
  if (p.brand.length) and.push({ manufacturer: { in: p.brand } })
  if (vehicle) {
    and.push({
      or: [{ 'fitment.universal': { equals: true } }, { 'fitment.vehicles': { in: [vehicle.id] } }],
    })
  }
  if (p.inStock || p.min || p.max) {
    // تنوع‌دارها جدا حساب می‌شوند: موجودی و قیمت خود محصول برایشان معنا ندارد
    const variable = await onyx.data.find<Pick<Product, 'enableVariants' | 'id' | 'inventory' | 'priceInIRT' | 'variants'>>(
      'products',
      {
        depth: 1,
        pagination: false,
        populate: { variants: { inventory: true, priceInIRT: true } },
        select: { enableVariants: true, inventory: true, priceInIRT: true, variants: true },
        where: { and: [{ _status: { equals: 'published' } }, { enableVariants: { equals: true } }] },
      },
      cached('products', 'variants'),
    )
    const { inStock: onlyInStock, max = Infinity, min = 0 } = p
    const simple: Where[] = [{ enableVariants: { not_equals: true } }]
    if (onlyInStock) simple.push({ inventory: { greater_than: 0 } })
    if (p.min) simple.push({ priceInIRT: { greater_than_equal: p.min } })
    if (p.max) simple.push({ priceInIRT: { less_than_equal: p.max } })
    const matching = variable.docs
      .filter((d) => {
        if (onlyInStock && !inStock(d)) return false
        if (!p.min && !p.max) return true
        const { price } = getPricing(d)
        return typeof price === 'number' && price >= min && price <= max
      })
      .map((d) => d.id)
    and.push({ or: [{ and: simple }, ...(matching.length ? [{ id: { in: matching } }] : [])] })
  }

  const where: Where = { and }
  const limit = PAGE_SIZE * p.page
  const find = <T>(args: Parameters<typeof onyx.data.find>[1]) =>
    onyx.data.find<T>('products', args, cached('products', 'media', 'variants'))
  const vehicleInfo = vehicle && { id: vehicle.id, slug: vehicle.slug, title: vehicle.title }

  if (p.sort !== 'newest') {
    // ترتیب دیتابیس قیمت تنوع‌ها را نمی‌بیند و null را در ترتیب نزولی اول می‌آورد؛ پس در حافظه مرتب می‌کنیم.
    const all = await find<Pick<Product, 'id' | keyof typeof PRICE_SELECT>>({
      depth: 1,
      pagination: false,
      populate: { variants: { priceInIRT: true } },
      select: PRICE_SELECT,
      sort: '-createdAt',
      where,
    })
    /** کوچک‌تر یعنی جلوتر؛ بی‌قیمت همیشه آخر */
    const rank = (d: Partial<Product>) => {
      const { compareAt, price } = getPricing(d)
      if (typeof price !== 'number') return Number.MAX_SAFE_INTEGER
      if (p.sort === 'discount') return compareAt ? price / compareAt - 1 : 0
      return p.sort === 'cheapest' ? price : -price
    }
    const ids = all.docs
      .map((d) => ({ id: d.id, rank: rank(d) }))
      .sort((a, b) => a.rank - b.rank)
      .slice(0, limit)
      .map((d) => d.id)

    if (!ids.length) return { products: [], total: 0, vehicle: vehicleInfo }

    const page = await find<ListingProduct>({
      depth: 1,
      limit: ids.length,
      pagination: false,
      populate: { variants: { inventory: true, priceInIRT: true } },
      select: PRODUCT_CARD_SELECT,
      where: { id: { in: ids } },
    })
    const byId = new Map(page.docs.map((d) => [d.id, d]))
    return {
      products: ids.map((id) => byId.get(id)).filter(Boolean) as ListingProduct[],
      total: all.totalDocs,
      vehicle: vehicleInfo,
    }
  }

  const res = await find<ListingProduct>({
    depth: 1,
    limit,
    populate: { variants: { inventory: true, priceInIRT: true } },
    select: PRODUCT_CARD_SELECT,
    sort: '-createdAt',
    where,
  })

  return { products: res.docs, total: res.totalDocs, vehicle: vehicleInfo }
}

/** عنوان صفحه برای AppBar و متادیتا: دستهٔ انتخابی، عبارت جستجو یا «فروشگاه». */
export const getListingTitle = (p: ListingParams, facets: ListingFacets, fallback = 'فروشگاه') => {
  if (p.q) return `جستجو: ${p.q}`
  if (p.category.length === 1) {
    return facets.categories.find((c) => String(c.id) === p.category[0])?.title ?? fallback
  }
  return fallback
}
