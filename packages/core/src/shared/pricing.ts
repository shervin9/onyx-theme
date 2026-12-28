import type { Product } from '../types'

/** درصد تخفیف گرد‌شده؛ اگر قیمت قبلی معتبر نبود ۰ */
export const discountPercent = (price?: number | null, compareAt?: number | null) =>
  price && compareAt && compareAt > price ? Math.round((1 - price / compareAt) * 100) : 0

export type Priced = { priceInIRT?: number | null }

/** قیمت واحد یک قلم سبد/سفارش: قیمت تنوع اگر هست، وگرنه قیمت محصول (تومان) */
export const unitPrice = (product: Priced, variant?: Priced | null) =>
  variant?.priceInIRT ?? product.priceInIRT ?? 0

/**
 * قیمت فروش، قیمت قبل از تخفیف و درصد تخفیف یک محصول. تنوع‌دار: ارزان‌ترین تنوع، و `from` یعنی
 * تنوع‌ها قیمت‌های متفاوت دارند («از …»).
 */
export const getPricing = (product: Partial<Product>) => {
  let price = product.priceInIRT ?? undefined
  const prices: number[] = (product.enableVariants ? (product.variants?.docs ?? []) : []).flatMap((v: unknown) =>
    typeof (v as Priced | null)?.priceInIRT === 'number' ? [(v as { priceInIRT: number }).priceInIRT] : [],
  )
  if (prices.length) price = Math.min(...prices)
  const from = prices.some((p) => p !== price)

  const compareAt = product.compareAtPrice ?? undefined
  const discount = discountPercent(price, compareAt)

  return { compareAt: discount ? compareAt : undefined, discount, from, price }
}
