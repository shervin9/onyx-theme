'use client'

import { Icon } from '@/components/icons/Icon'
import { Price } from '@/components/Price'
import { formatToman } from '@onyx/core/shared'
import { toPersianDigits } from '@onyx/core/persian'
import { cn } from '@/utilities/cn'

import type { CartTotals } from './cartData'

/** نوار پیشرفت ارسال رایگان: «X تومان تا ارسال رایگان» */
export const FreeShippingProgress = ({
  className,
  totals,
}: {
  className?: string
  totals: Pick<CartTotals, 'remainingForFree' | 'settings' | 'subtotal' | 'threshold'>
}) => {
  const { remainingForFree, settings, subtotal, threshold } = totals
  if (!settings || threshold <= 0) return null
  const done = remainingForFree === 0
  const percent = Math.min(100, Math.round((subtotal / threshold) * 100))

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <p className="flex items-center gap-1.5 text-xs leading-5">
        <Icon
          className={cn('shrink-0', done ? 'text-success-foreground' : 'text-brand-text')}
          name="truck"
          size={18}
        />
        {done ? (
          <span className="font-medium text-success-foreground">ارسال این سفارش رایگان است</span>
        ) : (
          <span className="text-muted-foreground">
            <b className="font-bold text-foreground">{formatToman(remainingForFree)}</b> تا ارسال
            رایگان
          </span>
        )}
      </p>
      <div
        aria-label="پیشرفت تا ارسال رایگان"
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={percent}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-500',
            done ? 'bg-success-foreground' : 'bg-brand',
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

/** ردیف‌های جمع سبد؛ در سبد، کشو و خلاصهٔ مراحل پرداخت مشترک است. */
export const CartSummary = ({
  className,
  shippingLabel = 'هزینهٔ ارسال',
  totals,
}: {
  className?: string
  shippingLabel?: string
  totals: CartTotals
}) => {
  const { count, coupon, couponDiscount, listTotal, savings, shipping, total } = totals

  return (
    <dl className={cn('flex flex-col gap-3 text-sm', className)}>
      <div className="flex items-center justify-between gap-2">
        <dt className="text-muted-foreground">جمع کالاها ({toPersianDigits(count)})</dt>
        <dd>
          <Price amount={listTotal} as="span" className="font-medium" />
        </dd>
      </div>
      {savings > 0 && (
        <div className="flex items-center justify-between gap-2 text-deal-text">
          <dt>سود شما از تخفیف</dt>
          <dd className="font-bold">
            <span aria-hidden>−</span>
            <Price amount={savings} as="span" />
          </dd>
        </div>
      )}
      {couponDiscount > 0 && (
        <div className="flex items-center justify-between gap-2 text-deal-text">
          <dt className="flex min-w-0 items-center gap-1.5">
            <Icon className="shrink-0" name="discount" size={16} />
            <span className="truncate">
              تخفیف کد{' '}
              <span className="font-bold" dir="ltr">
                {coupon.status.code}
              </span>
            </span>
          </dt>
          <dd className="shrink-0 font-bold">
            <span aria-hidden>−</span>
            <Price amount={couponDiscount} as="span" />
          </dd>
        </div>
      )}
      <div className="flex items-center justify-between gap-2">
        <dt className="text-muted-foreground">{shippingLabel}</dt>
        <dd className="font-medium">
          {shipping === undefined ? (
            <span className="inline-block h-4 w-20 animate-pulse rounded bg-muted align-middle" />
          ) : shipping === 0 ? (
            <span className="text-success-foreground">
              رایگان
              {coupon.freeShipping && <span className="text-xs font-normal"> (کد تخفیف)</span>}
            </span>
          ) : (
            <Price amount={shipping} as="span" />
          )}
        </dd>
      </div>
      <div className="flex items-center justify-between gap-2 border-t pt-3">
        <dt className="font-bold">مبلغ قابل پرداخت</dt>
        <dd>
          <Price amount={total} as="span" className="text-lg font-black" />
        </dd>
      </div>
    </dl>
  )
}
