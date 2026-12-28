import type { User } from '@/payload-types'

import { mobileFromGuestEmail } from '@/lib/guestEmail'

/** خلاصهٔ کاربر برای نمایش (سایدبار، کارت‌ها)؛ شمارهٔ موبایل از فیلد یا ایمیل مهمان استخراج می‌شود. */
export const userSummary = (user: Pick<User, 'email' | 'mobile' | 'name'>) => {
  const mobile = user.mobile || mobileFromGuestEmail(user.email) || null
  const realEmail = mobileFromGuestEmail(user.email) ? null : user.email
  return { email: realEmail, mobile, name: user.name?.trim() || null }
}

export type UserSummary = ReturnType<typeof userSummary>
