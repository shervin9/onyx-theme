/** ابزارهای متن و عدد فارسی؛ بدون وابستگی، در سرور و کلاینت قابل استفاده. */

const faDigits = '۰۱۲۳۴۵۶۷۸۹'
const arDigits = '٠١٢٣٤٥٦٧٨٩'

/** ارقام فارسی و عربی را به لاتین تبدیل می‌کند. */
export const toLatinDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String(faDigits.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arDigits.indexOf(d)))

/** «ي»/«ى» و «ك» عربی را به «ی» و «ک» فارسی برمی‌گرداند (جستجو و تطبیق نام‌ها) */
export const normalizePersianText = (value: string) =>
  value.replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')

export const toPersianDigits = (value: string | number) =>
  String(value).replace(/\d/g, (d) => faDigits[Number(d)]!)

/**
 * شمارهٔ موبایل را به قالب 09xxxxxxxxx برمی‌گرداند یا اگر معتبر نبود undefined.
 * ورودی‌هایی مثل «۰۹۱۲ ۳۴۵ ۶۷۸۹»، «+989123456789» و «9123456789» پذیرفته می‌شوند.
 */
export const normalizeMobile = (value?: string | null): string | undefined => {
  if (!value) return undefined
  const digits = toLatinDigits(value).replace(/\D/g, '')
  const match = digits.match(/^(?:0098|98|0)?(9\d{9})$/)
  return match ? `0${match[1]}` : undefined
}
