'use client'

import type { Media as MediaType, Product, ShopSetting, VariantOption } from '@/payload-types'

import { useCart } from '@onyx/react'
import { useEffect, useMemo, useState } from 'react'

import type { CartItem } from '.'

import { useCheckoutFlow } from '@/components/checkout/flowState'
import { qualifiesForFreeShipping } from '@onyx/core/shared'

import { useCoupon } from './useCoupon'
import { relationId } from '@onyx/core/shared'
import { unitPrice } from '@onyx/core/shared'

export type ShopSettings = Pick<ShopSetting, 'freeShippingThreshold' | 'shippingCost'>

// تنظیمات فروشگاه یک بار در هر بارگذاری صفحه گرفته می‌شود و بین سبد، کشو و مراحل پرداخت مشترک است
let settingsPromise: Promise<ShopSettings> | undefined
const loadSettings = () =>
  (settingsPromise ??= fetch('/api/globals/shop-settings?depth=0')
    .then((res) => (res.ok ? res.json() : Promise.reject()))
    .then((data: ShopSettings) => ({
      freeShippingThreshold: data?.freeShippingThreshold ?? 0,
      shippingCost: data?.shippingCost ?? 0,
    }))
    .catch(() => {
      settingsPromise = undefined
      return { freeShippingThreshold: 0, shippingCost: 0 }
    }))

/** هزینهٔ ارسال و آستانهٔ ارسال رایگان از تنظیمات فروشگاه؛ تا رسیدن پاسخ undefined است. */
export const useShopSettings = () => {
  const [settings, setSettings] = useState<ShopSettings>()
  useEffect(() => {
    let alive = true
    loadSettings().then((s) => alive && setSettings(s))
    return () => {
      alive = false
    }
  }, [])
  return settings
}

type ProductExtras = Pick<Product, 'compareAtPrice' | 'id' | 'manufacturer'>

/*
 * کوئری سبد در Provider فقط عنوان، اسلاگ، گالری، موجودی و قیمت را populate می‌کند؛
 * قیمت پیش از تخفیف و سازنده جداگانه و یک‌جا برای همهٔ کالاهای سبد گرفته می‌شود.
 */
const extrasCache = new Map<number | string, ProductExtras>()

const useProductExtras = (ids: (number | string)[]) => {
  const key = [...new Set(ids)].sort().join(',')
  const [, force] = useState(0)

  useEffect(() => {
    const missing = key.split(',').filter((id) => id && !extrasCache.has(Number(id)))
    if (!missing.length) return
    let alive = true
    const query = new URLSearchParams({ depth: '0', limit: String(missing.length) })
    missing.forEach((id, i) => query.set(`where[id][in][${i}]`, id))
    ;['compareAtPrice', 'manufacturer'].forEach((f) => query.set(`select[${f}]`, 'true'))
    fetch(`/api/products?${query}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: { docs?: ProductExtras[] }) => {
        data.docs?.forEach((doc) => extrasCache.set(doc.id, doc))
        if (alive) force((n) => n + 1)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [key])

  return (id: number | string) => extrasCache.get(Number(id))
}

export type CartLine = {
  item: CartItem
  id: string
  product: Product
  href: string
  image?: MediaType | number | null
  manufacturer?: string | null
  options?: string
  quantity: number
  stock?: number | null
  unitPrice: number
  /** قیمت واحد پیش از تخفیف، فقط وقتی بیشتر از قیمت فروش باشد */
  unitCompareAt?: number
}

const toLine = (
  item: CartItem,
  extras: (id: number | string) => ProductExtras | undefined,
): CartLine | null => {
  if (typeof item.product !== 'object' || !item.product?.slug) return null
  const product = item.product
  const variant = item.variant && typeof item.variant === 'object' ? item.variant : undefined
  const price = unitPrice(product, variant)
  const extra = extras(product.id)
  const compareAt = extra?.compareAtPrice ?? product.compareAtPrice
  const options = variant?.options
    ?.map((o: number | VariantOption) => (typeof o === 'object' ? o.label : null))
    .filter(Boolean)
    .join('، ')

  return {
    id: String(item.id ?? `${product.id}-${variant?.id ?? ''}`),
    href: `/products/${product.slug}`,
    image: product.gallery?.[0]?.image ?? product.meta?.image ?? undefined,
    item,
    manufacturer: extra?.manufacturer ?? product.manufacturer,
    options: options || undefined,
    product,
    quantity: item.quantity ?? 1,
    stock: (variant ?? product).inventory,
    unitCompareAt: compareAt && compareAt > price ? compareAt : undefined,
    unitPrice: price,
  }
}

/** کالاهای سبد با اطلاعات نمایشی کامل */
export const useCartLines = () => {
  const { cart } = useCart()
  const items = useMemo(() => cart?.items ?? [], [cart?.items])
  const extras = useProductExtras(items.map((i) => relationId(i.product) ?? ''))
  return items.map((item) => toLine(item, extras)).filter((l): l is CartLine => l !== null)
}

/**
 * جمع‌های سبد: قیمت کالاها پیش از تخفیف، سود مشتری، هزینهٔ ارسال (از تنظیمات)
 * و فاصله تا ارسال رایگان. سرور هزینهٔ ارسال را مستقل و با همین قاعده حساب می‌کند.
 */
export const useCartTotals = () => {
  const { cart } = useCart()
  const lines = useCartLines()
  const settings = useShopSettings()

  const subtotal = cart?.subtotal ?? lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0)
  const savings = lines.reduce(
    (s, l) => s + (l.unitCompareAt ? (l.unitCompareAt - l.unitPrice) * l.quantity : 0),
    0,
  )
  const count = lines.reduce((n, l) => n + l.quantity, 0)
  const threshold = settings?.freeShippingThreshold ?? 0
  const freeShipping = qualifiesForFreeShipping(subtotal, threshold)
  const [flow] = useCheckoutFlow()
  // اگر در مراحل پرداخت روش ارسالی (با قیمت سرور) انتخاب شده، همان نمایش داده می‌شود
  const baseShipping =
    flow.shippingQuote?.price ??
    (settings === undefined ? undefined : freeShipping ? 0 : settings.shippingCost)
  const remainingForFree = threshold > 0 ? Math.max(0, threshold - subtotal) : 0
  // کد تخفیف: مبلغ را سرور حساب کرده؛ کد «ارسال رایگان» هزینهٔ ارسال را صفر می‌کند
  const coupon = useCoupon()
  const couponDiscount = Math.min(coupon.discount, subtotal)
  const shipping = coupon.freeShipping ? 0 : baseShipping

  return {
    coupon,
    couponDiscount,
    count,
    lines,
    listTotal: subtotal + savings,
    remainingForFree,
    savings,
    settings,
    shipping,
    subtotal,
    threshold,
    total: Math.max(0, subtotal - couponDiscount) + (shipping ?? 0),
  }
}

/** تا سبد از localStorage/API نرسیده، «سبد خالی» نشان داده نشود. */
export const useCartReady = () => {
  const { cart } = useCart()
  const [timedOut, setTimedOut] = useState(false)
  useEffect(() => {
    if (cart) return
    const t = window.setTimeout(() => setTimedOut(true), 1500)
    return () => window.clearTimeout(t)
  }, [cart])
  return Boolean(cart) || timedOut
}

export type CartTotals = ReturnType<typeof useCartTotals>

/** تعداد کل اقلام سبد (برای نشان روی آیکون سبد) */
export const useCartCount = () => {
  const { cart } = useCart()
  return cart?.items?.reduce((n, item) => n + (item.quantity ?? 0), 0) ?? 0
}
