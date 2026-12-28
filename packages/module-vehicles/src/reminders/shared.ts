/**
 * ثابت‌ها و منطق مشترک یادآورها (سرور + مرورگر؛ بدون وابستگی به Payload).
 */
import {
  addDays,
  addJalaliMonths,
  daysBetween,
  type DayKey,
  isDayKey,
  tehranDayKey,
  toJalaliParts,
} from './dates'

export const REMINDER_TYPES = ['insurance', 'inspection', 'fuelQuota', 'oilChange', 'carWash', 'custom'] as const
export type ReminderType = (typeof REMINDER_TYPES)[number]

export const REPEAT_OPTIONS = ['none', 'monthly', 'yearly', 'days'] as const
export type ReminderRepeat = (typeof REPEAT_OPTIONS)[number]

/** کانال‌های ارسال؛ «push» بعداً با اعلان مرورگر/اپ اضافه می‌شود. */
export const REMINDER_CHANNELS = ['sms'] as const

export type ReminderTypeMeta = {
  /** پیشنهاد محصول در پیامک */
  categorySlug?: string
  icon: string
  label: string
  notifyDaysBefore: number
  repeat: ReminderRepeat
  repeatEveryDays?: number
  /** عبارت پیشنهاد محصول در پیامک */
  suggestion: string
}

export const REMINDER_TYPE_META: Record<ReminderType, ReminderTypeMeta> = {
  insurance: {
    categorySlug: 'tools-emergency',
    icon: 'shield',
    label: 'بیمهٔ شخص ثالث',
    notifyDaysBefore: 10,
    repeat: 'yearly',
    suggestion: 'کیت اضطراری مناسب ماشینت',
  },
  inspection: {
    categorySlug: 'tools-emergency',
    icon: 'dashboard-gauge',
    label: 'معاینهٔ فنی',
    notifyDaysBefore: 7,
    repeat: 'yearly',
    suggestion: 'لوازم ایمنی و اضطراری مناسب ماشینت',
  },
  fuelQuota: {
    categorySlug: 'chargers-gadgets',
    icon: 'fuel',
    label: 'سهمیهٔ بنزین',
    notifyDaysBefore: 1,
    repeat: 'monthly',
    suggestion: 'شارژر و گجت‌های مناسب ماشینت',
  },
  oilChange: {
    categorySlug: 'fluids',
    icon: 'motor-oil',
    label: 'تعویض روغن',
    notifyDaysBefore: 3,
    repeat: 'days',
    repeatEveryDays: 90,
    suggestion: 'روغن و مایعات مناسب ماشینت',
  },
  carWash: {
    categorySlug: 'car-care',
    icon: 'spray-bottle',
    label: 'شستشو',
    notifyDaysBefore: 0,
    repeat: 'days',
    repeatEveryDays: 14,
    suggestion: 'محصولات شستشو و نظافت خودرو',
  },
  custom: {
    icon: 'bell',
    label: 'یادآور دلخواه',
    notifyDaysBefore: 1,
    repeat: 'none',
    suggestion: 'محصولات مناسب ماشینت',
  },
}

export const REPEAT_LABELS: Record<ReminderRepeat, string> = {
  days: 'هر چند روز',
  monthly: 'ماهانه',
  none: 'یک‌بار',
  yearly: 'سالانه',
}

export const isReminderType = (v: unknown): v is ReminderType =>
  typeof v === 'string' && (REMINDER_TYPES as readonly string[]).includes(v)

/** حداقل داده‌ای که برای محاسبهٔ رخداد بعدی لازم است */
export type RepeatSpec = {
  dayOfMonth?: number | null
  dueDate: string
  repeat?: ReminderRepeat | null
  repeatEveryDays?: number | null
}

/** کلید روزِ سررسید (ISO ذخیره‌شده یا YYYY-MM-DD) */
export const dueKey = (dueDate: string): DayKey => (isDayKey(dueDate) ? dueDate : tehranDayKey(dueDate))

/** رخداد بعد از سررسید فعلی؛ برای تکرار «یک‌بار» null */
export const nextOccurrence = (spec: RepeatSpec): DayKey | null => {
  const due = dueKey(spec.dueDate)
  switch (spec.repeat) {
    case 'monthly':
      return addJalaliMonths(due, 1, spec.dayOfMonth || toJalaliParts(due).jd)
    case 'yearly': {
      return addJalaliMonths(due, 12)
    }
    case 'days':
      return addDays(due, Math.max(1, spec.repeatEveryDays || 30))
    default:
      return null
  }
}

/**
 * اولین رخدادی که از `today` گذشته نباشد (برای جلو بردن یادآورهای تکراری عقب‌افتاده).
 * اگر `includeToday` false باشد، رخداد امروز هم رد می‌شود (برای «انجام شد»).
 */
export const rollForward = (spec: RepeatSpec, today: DayKey, includeToday = true): DayKey | null => {
  let due = dueKey(spec.dueDate)
  const ahead = (d: DayKey) => (includeToday ? daysBetween(today, d) >= 0 : daysBetween(today, d) > 0)
  if (ahead(due)) return due
  for (let i = 0; i < 1000; i += 1) {
    const next = nextOccurrence({ ...spec, dueDate: due })
    if (!next) return null
    due = next
    if (ahead(due)) return due
  }
  return null
}
