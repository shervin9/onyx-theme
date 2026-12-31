'use client'

import type { Address } from '@/payload-types'

import { useAuth } from '@/providers/Auth'
import { storageKey } from '@/site.config'
import { useCallback, useSyncExternalStore } from 'react'

/**
 * دادهٔ مراحل پرداخت (موبایل مهمان، آدرس، روش ارسال، توضیحات) در sessionStorage می‌ماند
 * تا با رفت‌وبرگشت بین مراحل یا تازه‌سازی صفحه از دست نرود و با بستن تب پاک شود.
 */
export const CHECKOUT_FLOW_KEY = storageKey('checkout-flow')

export type CheckoutAddress = Partial<Omit<Address, 'country'>> & { country?: string }

export type CheckoutFlow = {
  address?: CheckoutAddress
  gateway?: string
  mobile?: string
  notes?: string
  shippingMethod?: string
  /** گزینهٔ ارسال انتخاب‌شده با قیمتی که سرور محاسبه کرده (فقط برای نمایش؛ مبلغ نهایی را سرور تعیین می‌کند) */
  shippingQuote?: { eta?: string; id: string; label: string; price: number; /** جمع سبدی که برایش قیمت گرفته شد */ subtotal?: number }
}

const listeners = new Set<() => void>()
let cachedRaw: string | null | undefined
let cachedValue: CheckoutFlow = {}

const read = (): CheckoutFlow => {
  let raw: string | null = null
  try {
    raw = sessionStorage.getItem(CHECKOUT_FLOW_KEY)
  } catch {
    // حالت خصوصی یا مسدود بودن storage
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw
    try {
      cachedValue = raw ? (JSON.parse(raw) as CheckoutFlow) : {}
    } catch {
      cachedValue = {}
    }
  }
  return cachedValue
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

const EMPTY: CheckoutFlow = {}

export const updateCheckoutFlow = (patch: Partial<CheckoutFlow>) => {
  const next = { ...read(), ...patch }
  try {
    sessionStorage.setItem(CHECKOUT_FLOW_KEY, JSON.stringify(next))
  } catch {
    cachedRaw = undefined
    cachedValue = next
  }
  listeners.forEach((l) => l())
}

export const clearCheckoutFlow = () => {
  try {
    sessionStorage.removeItem(CHECKOUT_FLOW_KEY)
  } catch {
    // نادیده
  }
  listeners.forEach((l) => l())
}

/** [state, update, hydrated] — در رندر سرور و اولین رندر کلاینت hydrated=false است. */
export const useCheckoutFlow = () => {
  const state = useSyncExternalStore(subscribe, read, () => EMPTY)
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
  const update = useCallback((patch: Partial<CheckoutFlow>) => updateCheckoutFlow(patch), [])
  return [state, update, hydrated] as const
}

/**
 * وضعیت ورود برای مراحل پرداخت. `status` در AuthProvider فقط رویداد ورود/خروج را نشان می‌دهد
 * و برای مهمان undefined می‌ماند؛ پس از `user` استفاده می‌شود: undefined یعنی هنوز بررسی نشده.
 */
export const useCheckoutAuth = (): 'guest' | 'loading' | 'user' => {
  const { user } = useAuth()
  return user === undefined ? 'loading' : user ? 'user' : 'guest'
}
