import { toPersianDigits } from '@onyx/core/persian'
import { cn } from '@/utilities/cn'
import React from 'react'

const countSizes = {
  sm: 'h-4 min-w-4 text-[9px]',
  md: 'h-[18px] min-w-[18px] text-[10px]',
  lg: 'h-5 min-w-5 text-[11px]',
}

/**
 * نشان تعداد روی آیکون (سبد خرید و…): با هر تغییر عدد دوباره «می‌پرد» (fx-badge).
 * جایگاهش را والد با className تعیین می‌کند (مثلاً `-top-1 -end-1`).
 */
export const CountBadge = ({
  className,
  count,
  size = 'md',
  tone = 'deal',
}: {
  className?: string
  count: number
  size?: keyof typeof countSizes
  tone?: 'brand' | 'deal'
}) =>
  count > 0 ? (
    <span
      className={cn(
        'fx-badge absolute grid place-items-center rounded-full px-1 font-black leading-none text-white ring-2 ring-card',
        tone === 'brand' ? 'bg-brand' : 'bg-deal',
        countSizes[size],
        className,
      )}
      key={count}
    >
      {toPersianDigits(count > 99 ? '99+' : count)}
    </span>
  ) : null

/** برچسب درصد تخفیف، مثل «۲۰٪» */
export const DiscountBadge = ({ className, percent }: { className?: string; percent: number }) => (
  <span
    className={cn(
      'rounded-sm bg-deal-soft px-1.5 py-1 text-xs font-bold leading-none text-deal-text',
      className,
    )}
  >
    {toPersianDigits(percent)}٪
  </span>
)
