'use server'

import { OnyxError } from '@onyx/sdk'
import { headers as getHeaders } from 'next/headers.js'

import { onyx } from '@/lib/onyx'
import type { Order } from '@/payload-types'

export type FoundOrder = {
  amount: number | null
  createdAt: string
  id: number
  itemCount: number
  status: NonNullable<Order['status']> | null
  trackingCode: string | null
}

export type FindOrderResult = { error?: string; order?: FoundOrder }

/**
 * پیگیری سفارش با «شمارهٔ سفارش + شمارهٔ موبایل». فقط وضعیت کلی را برمی‌گرداند؛
 * جزئیات کامل (آدرس، اقلام) پس از ورود با همان موبایل در حساب کاربر دیده می‌شود.
 * جستجو و محدودیت تعداد در بک‌اند انجام می‌شود (POST /api/storefront/orders/lookup).
 */
export async function findOrder({
  mobile,
  orderID,
}: {
  mobile: string
  orderID: string
}): Promise<FindOrderResult> {
  const ip = (await getHeaders()).get('x-forwarded-for') ?? ''
  try {
    return await onyx.request<FindOrderResult>('POST', '/storefront/orders/lookup', {
      body: { mobile, orderID },
      init: ip ? { headers: { 'x-forwarded-for': ip } } : undefined,
    })
  } catch (err) {
    if (err instanceof OnyxError && err.status < 500) return { error: err.message }
    console.error('findOrder failed', err)
    return { error: 'مشکلی پیش آمد. لطفاً دوباره تلاش کنید.' }
  }
}
