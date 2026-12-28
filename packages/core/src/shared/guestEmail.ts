/**
 * ایمیل جایگزین برای مهمان‌هایی که فقط موبایل وارد می‌کنند: «09xxxxxxxxx@guest.<دامنهٔ فروشگاه>».
 * دامنه از هویت فروشگاه می‌آید (در سرور: getOnyxSite(payload).domain).
 */
export const guestEmailDomain = (domain: string) => `guest.${domain}`
export const guestEmailFromMobile = (mobile: string, domain: string) =>
  `${mobile}@${guestEmailDomain(domain)}`
export const mobileFromGuestEmail = (email: string | null | undefined, domain: string) =>
  email?.endsWith(`@${guestEmailDomain(domain)}`) ? email.split('@')[0] : undefined
