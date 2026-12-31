/**
 * هدرهای امنیتی همهٔ پاسخ‌ها؛ next.config سایت و پنل هر دو از همین می‌گیرند، پس با آپدیت به همهٔ فروشگاه‌ها می‌رسد.
 *
 * script-src عمداً باز است: صفحه‌ها کش می‌شوند (nonce ندارند) و هر فروشگاه با Tag Manager ابزار خودش
 * (آمار، گفت‌وگو) را می‌گذارد. ارزش اصلی این CSP بستن قاب گرفتن سایت، <base>، <object> و اسکریپت غیر https است.
 */
const CSP = [
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https:",
  // پیش‌نمایش زندهٔ پنل سایت را در قاب همان دامنه باز می‌کند
  "frame-ancestors 'self'",
].join('; ')

export const securityHeaders = {
  source: '/:path*',
  headers: [
    // مرورگر روی http نادیده‌اش می‌گیرد. زیردامنه‌ها مال مشتری‌اند و شاید https نداشته باشند
    { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
    { key: 'Content-Security-Policy', value: CSP },
    { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    // اینماد و درگاه‌ها دامنهٔ فروشگاه را از Referer می‌خوانند؛ مسیر کامل فرستاده نمی‌شود
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ],
}
