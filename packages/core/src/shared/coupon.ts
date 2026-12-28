import { toLatinDigits } from '../persian'

/**
 * بخش مشترک (سرور و مرورگر) کدهای تخفیف: نرمال‌سازی کد و شکل پاسخ endpointها.
 * محاسبهٔ واقعی تخفیف فقط در سرور (src/lib/couponServer.ts) انجام می‌شود.
 */

export const COUPON_TYPES = {
  fixed: 'مبلغ ثابت',
  freeShipping: 'ارسال رایگان',
  percent: 'درصدی',
} as const

export type CouponType = keyof typeof COUPON_TYPES

/** «  zemestan ۱۴۰۵ » → «ZEMESTAN1405»؛ ارقام فارسی/عربی لاتین، فاصله و نیم‌فاصله حذف و حروف بزرگ می‌شوند. */
export const normalizeCouponCode = (raw: unknown): string =>
  typeof raw === 'string'
    ? toLatinDigits(raw)
        .replace(/[\s‌‏‎]+/g, '')
        .toUpperCase()
    : ''

export const COUPON_CODE_PATTERN = /^[A-Z0-9_-]{3,32}$/

/** وضعیت کد تخفیفِ سبد که endpointهای /api/coupons/* برمی‌گردانند. */
export type CouponStatus = {
  /** کدی روی سبد ثبت شده است (حتی اگر فعلاً قابل استفاده نباشد) */
  applied: boolean
  code?: string
  /** مبلغ تخفیف کالاها به تومان */
  discount: number
  /** خطای اعتبارسنجی فعلی (مثلاً بعد از تغییر سبد: حداقل خرید) */
  error?: string
  freeShipping?: boolean
  title?: string
  type?: CouponType
  /** کد ثبت‌شده هم‌اکنون معتبر است */
  valid: boolean
}

export const EMPTY_COUPON_STATUS: CouponStatus = { applied: false, discount: 0, valid: false }
