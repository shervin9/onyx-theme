'use client'

import { Icon } from '@/components/icons/Icon'
import { usePdp } from '@/components/product/context'
import { NotifyMe } from '@/components/product/NotifyMe'
import { toPersianDigits } from '@onyx/core/persian'
import { cn } from '@/utilities/cn'
import { Button } from '@kashi-ui/react'
import Link from 'next/link'
import React from 'react'

/** شمارندهٔ تعداد در سبد (− ۲ +)؛ با رسیدن به صفر ردیف از سبد حذف می‌شود. */
export const QuantityStepper = ({ className }: { className?: string }) => {
  const { busy, decrement, increment, maxed, quantity } = usePdp()
  const btn =
    'grid size-11 shrink-0 place-items-center rounded-xl transition-colors hover:bg-accent disabled:opacity-40'
  return (
    <div
      aria-busy={busy}
      className={cn(
        'flex h-12 items-center justify-between gap-1 rounded-xl bg-card px-0.5 ring-1 ring-border',
        className,
      )}
    >
      <button
        aria-label="افزودن یک عدد"
        className={btn}
        disabled={busy || maxed}
        onClick={increment}
        type="button"
      >
        <Icon name="plus" size={20} />
      </button>
      <span
        aria-live="polite"
        className="min-w-8 text-center text-lg font-bold"
      >
        {toPersianDigits(quantity)}
      </span>
      <button
        aria-label={quantity === 1 ? 'حذف از سبد' : 'کم کردن یک عدد'}
        className={btn}
        disabled={busy}
        onClick={decrement}
        type="button"
      >
        <Icon name={quantity === 1 ? 'trash' : 'minus'} size={20} />
      </button>
    </div>
  )
}

/**
 * دکمهٔ خرید صفحهٔ محصول: «افزودن به سبد» → پس از افزودن، شمارندهٔ تعداد + «مشاهدهٔ سبد».
 * اگر تنوع انتخاب نشده باشد غیرفعال نیست؛ با لمس، انتخابگر را نشان می‌دهد.
 */
export function AddToCart({ compact = false }: { compact?: boolean }) {
  const { add, busy, inStock, needsVariant, priced, quantity, requestPick, stock } = usePdp()
  const soldOut = !inStock || stock === 0

  if (soldOut) return <NotifyMe />

  if (quantity > 0) {
    return (
      <div className="flex w-full items-center gap-2">
        <QuantityStepper className={compact ? 'w-[132px]' : 'w-[148px]'} />
        <Link
          className="flex h-12 min-w-0 flex-1 flex-col items-center justify-center rounded-xl text-center leading-tight ring-1 ring-border transition-colors hover:bg-accent"
          href="/cart"
        >
          <span className="text-[11px] text-muted-foreground">در سبد شما</span>
          <span className="flex items-center gap-0.5 text-sm font-bold text-brand-text">
            مشاهدهٔ سبد
            <Icon name="chevron-left" size={16} />
          </span>
        </Link>
      </div>
    )
  }

  if (!priced)
    return (
      <Button block className="!h-12" disabled size="lg" type="button" variant="secondary">
        قیمت ثبت نشده است
      </Button>
    )

  return (
    <Button
      block
      className="!h-12"
      iconStart={<Icon name="cart" size={20} />}
      loading={busy}
      onClick={() => (needsVariant ? requestPick({ sheet: compact }) : add())}
      size="lg"
      type="button"
      variant="primary"
    >
      افزودن به سبد
    </Button>
  )
}
