import type { User } from '@/payload-types'
import { type OnyxClient, OnyxError } from '@onyx/sdk'

import { redirect } from 'next/navigation'

import { onyxAsUser } from '@/lib/onyx'

/** کاربر واردشده (یا null برای مهمان) و کلاینتی که با کوکی همین کاربر درخواست می‌فرستد؛ قطعی بک‌اند «مهمان» نیست */
export const getOptionalUser = async (): Promise<{ onyx: OnyxClient; user: User | null }> => {
  const onyx = await onyxAsUser()
  const { user } = await onyx
    .request<{ user: User | null }>('GET', '/users/me')
    .catch((err: unknown) => {
      if (err instanceof OnyxError && (err.status === 401 || err.status === 403)) return { user: null }
      throw err
    })
  return { onyx, user: user ?? null }
}

/** آدرس صفحهٔ ورود با بازگشت به `returnTo` */
export const loginUrl = (returnTo: string) => `/login?redirect=${encodeURIComponent(returnTo)}`

/** کاربر واردشده را برمی‌گرداند؛ در غیر این صورت به /login با بازگشت به همین صفحه می‌فرستد. */
export const requireUser = async (returnTo: string): Promise<{ onyx: OnyxClient; user: User }> => {
  const { onyx, user } = await getOptionalUser()
  if (!user) redirect(loginUrl(returnTo))
  return { onyx, user }
}
