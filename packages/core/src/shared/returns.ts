/** دلیل مرجوعی؛ در فرم مشتری و پنل یکی است */
export const RETURN_REASONS = [
  { label: 'خراب یا آسیب‌دیده رسید', value: 'defective' },
  { label: 'کالای اشتباه فرستاده شد', value: 'wrong_item' },
  { label: 'با توضیح سایت فرق دارد', value: 'not_as_described' },
  { label: 'منصرف شدم', value: 'changed_mind' },
] as const

export const RETURN_STATUSES = [
  { label: 'در انتظار بررسی', value: 'requested' },
  { label: 'تأییدشده؛ منتظر رسیدن کالا', value: 'approved' },
  { label: 'کالا رسید؛ منتظر برگشت پول', value: 'received' },
  { label: 'پول برگشت داده شد', value: 'refunded' },
  { label: 'ردشده', value: 'rejected' },
  { label: 'لغو توسط مشتری', value: 'cancelled' },
] as const

export type ReturnReason = (typeof RETURN_REASONS)[number]['value']
export type ReturnStatus = (typeof RETURN_STATUSES)[number]['value']

const DAY = 86_400_000
/** مهلت از تحویل شمرده می‌شود ولی فقط زمان ارسال را داریم؛ این چند روز برای رسیدن بسته و روزهای تعطیل است */
export const RETURN_GRACE_DAYS = 7

/** آخرین لحظهٔ ثبت درخواست؛ null یعنی فروشگاه مرجوعی ندارد یا سفارش هنوز ارسال نشده */
export const returnDeadline = (shippedAt: null | string | undefined, returnDays: null | number | undefined) =>
  shippedAt && returnDays ? new Date(new Date(shippedAt).getTime() + (returnDays + RETURN_GRACE_DAYS) * DAY) : null

type Line = { quantity: number; unitPrice?: null | number }
type OrderLine = Line & { discount?: null | number; id?: null | string }
type OrderMoney = {
  amount?: null | number
  discount?: null | number
  items?: OrderLine[] | null
  shippingCost?: null | number
}

/**
 * مبلغ پیشنهادی برگشت (تومان): قیمت زمان خرید منهای سهم همین اقلام از کد تخفیف. اگر کل سفارش برگردد
 * هزینهٔ ارسال اولیه هم هست، یعنی همهٔ پول. قیمت زمان خرید را نداشته باشیم null است و مدیر خودش وارد می‌کند.
 */
export const suggestedRefund = (
  order: OrderMoney,
  lines: (Line & { line?: string })[],
  { full, refunded = 0 }: { full: boolean; refunded?: number },
): null | number => {
  const paid = order.amount ?? 0
  if (full) return Math.max(0, paid - refunded)
  const all = order.items ?? []
  if ([...all, ...lines].some((l) => typeof l.unitPrice !== 'number')) return null
  const sum = (list: Line[]) =>
    list.reduce((total, l) => total + l.unitPrice! * l.quantity, 0)
  const subtotal = sum(all)
  if (!subtotal) return null
  const left = Math.max(0, paid - refunded)
  // سهم هر ردیف از کد هنگام خرید ثبت شده؛ سفارش‌های قدیمی ندارند و تخفیفشان به نسبت قیمت پخش می‌شود
  const own = lines.map((l) => all.find((item) => item.id && item.id === l.line))
  if (own.every((item) => typeof item?.discount === 'number')) {
    const discount = lines.reduce((total, l, i) => total + (own[i]!.discount! * l.quantity) / own[i]!.quantity, 0)
    return Math.min(Math.round(sum(lines) - discount), left)
  }
  const share = 1 - Math.min(1, (order.discount ?? 0) / subtotal)
  return Math.min(Math.round(sum(lines) * share), left)
}

/** کارت ۱۶ رقمی یا شبا؛ شمارهٔ کارت با رقم کنترلی بررسی می‌شود. نامعتبر: null */
export const normalizeRefundAccount = (value: string): null | string => {
  const text = value.replace(/[\s-]/g, '').toUpperCase()
  if (/^IR\d{24}$/.test(text)) {
    const digits = `${text.slice(4)}1827${text.slice(2, 4)}`
    return BigInt(digits) % 97n === 1n ? text : null
  }
  if (!/^\d{16}$/.test(text)) return null
  const sum = [...text].reduce((total, d, i) => {
    const n = Number(d) * (i % 2 ? 1 : 2)
    return total + (n > 9 ? n - 9 : n)
  }, 0)
  return sum % 10 === 0 ? text : null
}
