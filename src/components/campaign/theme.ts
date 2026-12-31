import type { Campaign } from '@/payload-types'

/** پس‌زمینهٔ هیرو و بنر کمپین؛ فقط از توکن‌های برند (زعفرانی فقط برای کمپین‌های تخفیفی). */
export const accentClass: Record<NonNullable<NonNullable<Campaign['hero']>['accent']>, string> = {
  brand: 'bg-brand',
  deal: 'bg-deal',
  fresh: 'bg-[var(--k-pesteh-800)]',
  night: 'bg-hero',
}

export const seasonMeta: Record<Campaign['season'], { icon: string; label: string }> = {
  autumn: { icon: 'leaf', label: 'پاییز' },
  nowruz: { icon: 'gift', label: 'نوروز' },
  occasion: { icon: 'calendar', label: 'مناسبتی' },
  spring: { icon: 'sparkles', label: 'بهار' },
  summer: { icon: 'sun', label: 'تابستان' },
  winter: { icon: 'snowflake', label: 'زمستان' },
}

/** کالا برای خودرو مناسب است اگر یونیورسال باشد یا خودرو در فهرست سازگاری‌اش باشد. */
export const fitsVehicle = (
  product: { fitment: { universal: boolean; vehicles: number[] } },
  vehicleId?: number | null,
) => !vehicleId || product.fitment.universal || product.fitment.vehicles.includes(vehicleId)

export const isPurchasable = (p: {
  enableVariants?: boolean | null
  inventory?: number | null
  priceInIRT?: number | null
}) => !p.enableVariants && (p.inventory ?? 0) > 0 && Boolean(p.priceInIRT)
