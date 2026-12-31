'use client'

import { useCart } from '@onyx/react'
import { useCallback, useEffect, useSyncExternalStore } from 'react'

import { useCheckoutFlow } from '@/components/checkout/flowState'
import {
  apiFetch,
  type CouponStatus,
  EMPTY_COUPON_STATUS,
  normalizeCouponCode,
  relationId,
} from '@onyx/core/shared'
import { cartSecret } from '@/lib/cartSecret'
import { PENDING_COUPON_KEY } from '@/lib/coupon'
import { useAuth } from '@/providers/Auth'

/**
 * وضعیت کد تخفیف سبد در مرورگر. مبلغ تخفیف را همیشه سرور حساب می‌کند (/api/coupons/*)؛
 * این‌جا فقط نتیجه نگه داشته و بین سبد، کشو و مراحل پرداخت به اشتراک گذاشته می‌شود.
 * با هر تغییر سبد (تعداد، کالا، جمع) وضعیت دوباره از سرور گرفته می‌شود.
 */

type State = { key?: string; loading: boolean; status: CouponStatus }
export type ApplyResult = {
  error?: string
  ok: boolean
  /** با تغییر سبد ممکن است برطرف شود (حداقل خرید، کالای مشمول) */
  retryable?: boolean
  /** خطای گذرا (شبکه، سبدی که هنوز secret آن ذخیره نشده)؛ ربطی به خود کد ندارد */
  transient?: boolean
}

let state: State = { loading: false, status: EMPTY_COUPON_STATUS }
const listeners = new Set<() => void>()
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}
const SERVER_STATE: State = { loading: false, status: EMPTY_COUPON_STATUS }

let seq = 0

const post = async (path: string, body: Record<string, unknown>) => {
  const res = await fetch(`/api/coupons/${path}`, {
    body: JSON.stringify({ ...body, secret: cartSecret() }),
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
  })
  return (await res.json().catch(() => ({}))) as CouponStatus & {
    reason?: string
    retryable?: boolean
  }
}

const refresh = async (cartId: number | string, key: string, loggedIn: boolean, mobile?: string) => {
  const secret = cartSecret()
  // سبد مهمان بدون secret خوانده نمی‌شود؛ پلاگین هنگام بارگذاری secret را کمی دیرتر می‌نویسد، پس منتظر می‌مانیم
  if (!secret && !loggedIn) {
    set({ key, loading: false })
    scheduleRetry(key)
    return
  }
  const id = ++seq
  set({ key, loading: true })
  try {
    const query = new URLSearchParams({ cartId: String(cartId) })
    if (secret) query.set('secret', secret)
    if (mobile) query.set('mobile', mobile)
    const res = await fetch(`/api/coupons/status?${query}`, { credentials: 'include' })
    const data = (await res.json()) as CouponStatus
    if (id !== seq) return
    if (res.ok) {
      retries = 0
      set({ loading: false, status: data })
      return
    }
    set({ loading: false, status: EMPTY_COUPON_STATUS })
    scheduleRetry(key)
  } catch {
    if (id === seq) {
      set({ loading: false })
      scheduleRetry(key)
    }
  }
}

/** سبد تازه‌ساخته ممکن است هنوز secret نداشته باشد: چند بار با فاصله دوباره امتحان می‌شود */
let retries = 0
const scheduleRetry = (key: string) => {
  if (retries >= 3) return
  retries++
  window.setTimeout(() => {
    if (state.key === key) set({ key: undefined })
  }, 1500 * retries)
}

/** کد در انتظار (از لینک ?coupon=) */
export const readPendingCoupon = () => {
  try {
    return localStorage.getItem(PENDING_COUPON_KEY) ?? undefined
  } catch {
    return undefined
  }
}
export const writePendingCoupon = (code?: string) => {
  try {
    if (code) localStorage.setItem(PENDING_COUPON_KEY, code)
    else localStorage.removeItem(PENDING_COUPON_KEY)
  } catch {
    // storage مسدود است
  }
}

export const useCoupon = () => {
  const { cart } = useCart()
  const { user } = useAuth()
  const [flow] = useCheckoutFlow()
  const snapshot = useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  )

  const cartId = cart?.id
  const mobile = flow.mobile
  const fingerprint = (cart?.items ?? [])
    .map((i) => {
      const product = relationId(i.product)
      const variant = relationId(i.variant)
      return `${product}:${variant ?? ''}:${i.quantity}`
    })
    .join(',')
  const key = cartId ? `${cartId}|${cart?.subtotal ?? ''}|${fingerprint}|${mobile ?? ''}` : ''

  useEffect(() => {
    if (!cartId) {
      if (state.key) set({ key: undefined, loading: false, status: EMPTY_COUPON_STATUS })
      return
    }
    if (state.key === key) return
    void refresh(cartId, key, Boolean(user), mobile)
    // snapshot.key: پس از خطا کلید پاک می‌شود تا دوباره درخواست برود
  }, [cartId, key, mobile, snapshot.key, user])

  const apply = useCallback(
    async (raw: string): Promise<ApplyResult> => {
      const code = normalizeCouponCode(raw)
      if (!code) return { error: 'کد تخفیف را وارد کنید.', ok: false }
      if (!cartId)
        return { error: 'ابتدا کالایی به سبد خرید اضافه کنید.', ok: false, retryable: true }
      const id = ++seq
      set({ loading: true })
      try {
        const data = await post('apply', { cartId, code, mobile })
        if (id === seq) {
          if (data.valid) set({ key, loading: false, status: data })
          else set({ loading: false })
        }
        if (data.valid) return { ok: true }
        return {
          error: data.error ?? 'کد تخفیف نامعتبر است.',
          ok: false,
          retryable: data.retryable,
          transient: !data.reason,
        }
      } catch {
        if (id === seq) set({ loading: false })
        return { error: 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.', ok: false, transient: true }
      }
    },
    [cartId, key, mobile],
  )

  /** false یعنی حذف نشد و کد هنوز روی سبد است */
  const remove = useCallback(async () => {
    if (!cartId) return false
    const id = ++seq
    set({ loading: true })
    try {
      await apiFetch('/api/coupons/remove', { body: { cartId, secret: cartSecret() } })
      if (id === seq) set({ key, loading: false, status: EMPTY_COUPON_STATUS })
      return true
    } catch {
      // کد هنوز روی سبد سرور است؛ نشانش هم می‌ماند
      if (id === seq) set({ loading: false })
      return false
    }
  }, [cartId, key])

  /** دریافت دوبارهٔ وضعیت از سرور (مثلاً بعد از خطای پرداخت) */
  const reload = useCallback(async () => {
    if (cartId) await refresh(cartId, key, Boolean(user), mobile)
    return state.status
  }, [cartId, key, mobile, user])

  // فقط وضعیتِ همین سبد (نه پاسخ قدیمی سبد دیگر)
  const status =
    snapshot.key && cartId && snapshot.key.startsWith(`${cartId}|`)
      ? snapshot.status
      : EMPTY_COUPON_STATUS
  return {
    apply,
    /** تخفیف معتبر فعلی به تومان */
    discount: status.valid ? status.discount : 0,
    freeShipping: Boolean(status.valid && status.freeShipping),
    loading: snapshot.loading,
    reload,
    remove,
    status,
  }
}
