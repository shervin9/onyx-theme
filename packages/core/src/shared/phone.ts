import { toLatinDigits } from '../persian'

/** تلفن پشتیبانی واقعی؛ مقدار نمونه (۰۲۱-۰۰۰۰۰۰۰۰) یا خالی null است تا به مشتری نشان داده نشود */
export const realPhone = (value?: null | string) => {
  const phone = value?.trim()
  return phone && !/0{7}/.test(toLatinDigits(phone).replace(/\D/g, '')) ? phone : null
}

/** نویسه‌هایی که مدیر بین دو شماره می‌گذارد؛ فاصله و خط تیره داخل خود شماره هم می‌آید */
const BETWEEN = /[,،;؛/|\n]+|\s+(?:و|یا)\s+/

/** فیلد تلفن شاید چند شماره داشته باشد؛ هر کدام با نشانی tel جدا */
export const phoneList = (value?: null | string) =>
  (realPhone(value) ?? '')
    .split(BETWEEN)
    // «۰۹۱۲۱۲۳۴۵۶۷ ۰۹۳۵۱۲۳۴۵۶۷»: دو شمارهٔ کامل که فقط فاصله بینشان است
    .flatMap((part) => {
      const words = part.split(/\s+/).filter((w) => /\d/.test(toLatinDigits(w)))
      return words.length > 1 && words.every((w) => toLatinDigits(w).replace(/\D/g, '').length >= 8) ? words : [part]
    })
    .map((part) => part.trim())
    .filter((part) => /\d/.test(toLatinDigits(part)))
    .map((label) => ({ href: `tel:${toLatinDigits(label).replace(/[^\d+]/g, '')}`, label }))
