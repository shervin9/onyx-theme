import { storageKey } from '@/site.config'

/** کلید localStorage برای کدی که از لینک (?coupon=CODE) آمده و هنوز اعمال نشده */
export const PENDING_COUPON_KEY = storageKey('pending-coupon')
