import { toPersianDigits } from '@onyx/core/persian'

/**
 * تاریخ‌های یادآور — بدون وابستگی سنگین، هم در سرور (کار زمان‌بندی‌شده) هم در مرورگر.
 *
 * «روز» یادآور همیشه روز تقویمی به وقت تهران است. ایران از ۱۴۰۱ ساعت تابستانی ندارد،
 * پس اختلاف ثابت +۰۳:۳۰ کافی است و نتیجه به منطقهٔ زمانی سرور بستگی ندارد.
 * dueDate در پایگاه‌داده ساعت ۱۲ ظهر تهران آن روز ذخیره می‌شود تا در هر منطقهٔ زمانی
 * همان روز خوانده شود.
 */

const TEHRAN_OFFSET_MS = 3.5 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

export const JALALI_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
] as const

// ── تبدیل شمسی ↔ میلادی (الگوریتم jalaali-js، بر پایهٔ شمارهٔ روز ژولینی) ──
const div = (a: number, b: number) => ~~(a / b)
const mod = (a: number, b: number) => a - ~~(a / b) * b

const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394,
  2456, 3178,
]

const jalCal = (jy: number) => {
  const gy = jy + 621
  let leapJ = -14
  let jp = BREAKS[0]!
  let jump = 0
  for (let i = 1; i < BREAKS.length; i += 1) {
    const jm = BREAKS[i]!
    jump = jm - jp
    if (jy < jm) break
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4)
    jp = jm
  }
  let n = jy - jp
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4)
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150
  const march = 20 + leapJ - leapG
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33
  let leap = mod(mod(n + 1, 33) - 1, 4)
  if (leap === -1) leap = 4
  return { gy, leap, march }
}

const g2d = (gy: number, gm: number, gd: number) => {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752
  return d
}

const d2g = (jdn: number) => {
  let j = 4 * jdn + 139361631
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908
  const i = div(mod(j, 1461), 4) * 5 + 308
  const gd = div(mod(i, 153), 5) + 1
  const gm = mod(div(i, 153), 12) + 1
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6)
  return { gd, gm, gy }
}

const j2d = (jy: number, jm: number, jd: number) => {
  const r = jalCal(jy)
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1
}

const d2j = (jdn: number) => {
  const { gy } = d2g(jdn)
  let jy = gy - 621
  const r = jalCal(jy)
  let k = jdn - g2d(gy, 3, r.march)
  if (k >= 0) {
    if (k <= 185) return { jd: mod(k, 31) + 1, jm: 1 + div(k, 31), jy }
    k -= 186
  } else {
    jy -= 1
    k += 179
    if (r.leap === 1) k += 1
  }
  return { jd: mod(k, 30) + 1, jm: 7 + div(k, 30), jy }
}

export type JalaliDate = { jd: number; jm: number; jy: number }

export const isLeapJalaliYear = (jy: number) => jalCal(jy).leap === 0
export const jalaliMonthLength = (jy: number, jm: number) =>
  jm <= 6 ? 31 : jm <= 11 ? 30 : isLeapJalaliYear(jy) ? 30 : 29

// ── «کلید روز»: YYYY-MM-DD میلادی، به وقت تهران ──
export type DayKey = string

const pad = (n: number) => String(n).padStart(2, '0')

export const tehranDayKey = (date: Date | string | number = new Date()): DayKey =>
  new Date(new Date(date).getTime() + TEHRAN_OFFSET_MS).toISOString().slice(0, 10)

const keyParts = (key: DayKey) => key.split('-').map(Number) as [number, number, number]

const keyToJdn = (key: DayKey) => {
  const [y, m, d] = keyParts(key)
  return g2d(y, m, d)
}

const jdnToKey = (jdn: number): DayKey => {
  const { gd, gm, gy } = d2g(jdn)
  return `${gy}-${pad(gm)}-${pad(gd)}`
}

/** کلید روز ← Date محلی (نیمه‌شب)؛ برای تقویم انتخاب تاریخ در مرورگر */
export const dayKeyToLocalDate = (key: DayKey) => {
  const [y, m, d] = keyParts(key)
  return new Date(y, m - 1, d)
}

/** Date محلی ← کلید روز */
export const localDateToDayKey = (date: Date): DayKey =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

/** ظهر تهرانِ آن روز به ISO (برای ذخیرهٔ dueDate) */
export const dayKeyToISO = (key: DayKey) => {
  const [y, m, d] = keyParts(key)
  return new Date(Date.UTC(y, m - 1, d, 8, 30)).toISOString()
}

export const isDayKey = (value: unknown): value is DayKey =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)

export const addDays = (key: DayKey, days: number) => jdnToKey(keyToJdn(key) + days)

/** تعداد روز از a تا b (b − a) */
export const daysBetween = (a: DayKey, b: DayKey) => keyToJdn(b) - keyToJdn(a)

export const toJalaliParts = (key: DayKey): JalaliDate => d2j(keyToJdn(key))

export const fromJalali = (jy: number, jm: number, jd: number): DayKey =>
  jdnToKey(j2d(jy, jm, Math.min(jd, jalaliMonthLength(jy, jm))))

/** «۲۵ آذر» یا با سال «۲۵ آذر ۱۴۰۵» */
export const formatJalaliDay = (key: DayKey, { year = false }: { year?: boolean } = {}) => {
  const { jd, jm, jy } = toJalaliParts(key)
  return `${toPersianDigits(jd)} ${JALALI_MONTHS[jm - 1]}${year ? ` ${toPersianDigits(jy)}` : ''}`
}

/** «۱۴۰۵/۰۸/۱۷» */
export const formatJalaliNumeric = (key: DayKey) => {
  const { jd, jm, jy } = toJalaliParts(key)
  return toPersianDigits(`${jy}/${pad(jm)}/${pad(jd)}`)
}

/** همان روزِ ماه شمسیِ بعد (با محدود شدن به طول ماه؛ مثلاً ۳۱ ← ۳۰) */
export const addJalaliMonths = (key: DayKey, months: number, dayOfMonth?: number) => {
  const { jd, jm, jy } = toJalaliParts(key)
  const index = jy * 12 + (jm - 1) + months
  const ny = Math.floor(index / 12)
  const nm = (index % 12) + 1
  return fromJalali(ny, nm, dayOfMonth ?? jd)
}

/** اولین روز (امروز یا بعد از آن) که روزِ ماه شمسی‌اش dayOfMonth باشد */
export const nextJalaliDayOfMonth = (dayOfMonth: number, today: DayKey = tehranDayKey()) => {
  const { jy, jm } = toJalaliParts(today)
  const thisMonth = fromJalali(jy, jm, dayOfMonth)
  return daysBetween(today, thisMonth) >= 0 ? thisMonth : addJalaliMonths(thisMonth, 1, dayOfMonth)
}

/** «امروز»، «فردا»، «۱۰ روز دیگر»، «دیروز»، «۳ روز پیش» */
export const relativeDays = (days: number) => {
  if (days === 0) return 'امروز'
  if (days === 1) return 'فردا'
  if (days === -1) return 'دیروز'
  return days > 0 ? `${toPersianDigits(days)} روز دیگر` : `${toPersianDigits(-days)} روز پیش`
}

export const DAY_IN_MS = DAY_MS
