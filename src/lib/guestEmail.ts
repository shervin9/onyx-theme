import {
  guestEmailDomain,
  guestEmailFromMobile as coreGuestEmail,
  mobileFromGuestEmail as coreMobileFromGuestEmail,
} from '@onyx/core/shared'

import { siteConfig } from '@/site.config'

/** ایمیل جایگزین مهمان‌ها با دامنهٔ همین فروشگاه (کلاینت و سرور) */
export const GUEST_EMAIL_DOMAIN = guestEmailDomain(siteConfig.domain)
export const guestEmailFromMobile = (mobile: string) => coreGuestEmail(mobile, siteConfig.domain)
export const mobileFromGuestEmail = (email?: string | null) =>
  coreMobileFromGuestEmail(email, siteConfig.domain)
