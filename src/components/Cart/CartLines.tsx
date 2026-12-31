'use client'

import { Icon } from '@/components/icons/Icon'
import { Media } from '@/components/Media'
import { Price } from '@/components/Price'
import { formatNumber, formatToman } from '@onyx/core/shared'
import { toPersianDigits } from '@onyx/core/persian'
import { cn } from '@/utilities/cn'
import { Button } from '@kashi-ui/react'
import { useCart } from '@onyx/react'
import Link from 'next/link'
import { toast } from 'sonner'
import { ProductPlaceholder } from '@/components/ProductPlaceholder'

import { type CartLine, isShort, useCartLines } from './cartData'
import { discountPercent } from '@onyx/core/shared'
import { DiscountBadge } from '@/components/ui/badges'
import { EmptyState } from '@/components/ui/empty-state'
import { siteConfig } from '@/site.config'

const QuantityStepper = ({ line }: { line: CartLine }) => {
  const { decrementItem, incrementItem, isLoading, removeItem } = useCart()
  const { item, quantity: qty, stock } = line
  const atMax = typeof stock === 'number' && qty >= stock
  const run = (change: Promise<void>) =>
    change.catch(() => toast.error('سبد خرید تغییر نکرد؛ دوباره تلاش کنید.'))
  const btn =
    'grid h-full w-11 place-items-center rounded-xl transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40'

  return (
    <div className="flex h-11 items-center rounded-xl bg-card ring-1 ring-border">
      <button
        aria-label="افزایش تعداد"
        className={cn(btn, 'text-brand-text')}
        disabled={isLoading || atMax || !item.id}
        onClick={() => item.id && run(incrementItem(item.id))}
        type="button"
      >
        <Icon name="plus" size={18} />
      </button>
      <span aria-live="polite" className="min-w-7 text-center font-bold tabular-nums">
        {toPersianDigits(qty)}
      </span>
      <button
        aria-label={qty > 1 ? 'کاهش تعداد' : 'حذف از سبد'}
        className={cn(btn, qty > 1 ? 'text-brand-text' : 'text-destructive-foreground')}
        disabled={isLoading || !item.id}
        onClick={() => item.id && run(qty > 1 ? decrementItem(item.id) : removeItem(item.id))}
        type="button"
      >
        <Icon name={qty > 1 ? 'minus' : 'trash'} size={18} />
      </button>
    </div>
  )
}

const LineItem = ({
  compact,
  line,
  onNavigate,
}: {
  compact?: boolean
  line: CartLine
  onNavigate?: () => void
}) => {
  const { href, image, manufacturer, options, product, quantity, unitCompareAt, unitPrice } = line
  const discount = discountPercent(unitPrice, unitCompareAt)
  const meta = [manufacturer, options].filter(Boolean).join(' · ')

  return (
    <li className="flex gap-3 py-4 sm:gap-4">
      <Link
        className={cn(
          'packshot shrink-0 rounded-xl ring-1 ring-border',
          compact ? 'size-20' : 'size-24 sm:size-28',
        )}
        href={href}
        onClick={onNavigate}
      >
        {image && typeof image === 'object' ? (
          <Media fill resource={image} />
        ) : (
          <ProductPlaceholder size="sm" />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Link
          className="line-clamp-2 text-sm font-medium leading-6 hover:text-brand-text"
          href={href}
          onClick={onNavigate}
        >
          {product.title}
        </Link>
        {meta && <p className="truncate text-xs text-muted-foreground">{meta}</p>}
        {isShort(line) && (
          <p className="text-xs font-medium text-destructive-foreground">
            {line.stock
              ? `فقط ${toPersianDigits(line.stock)} عدد موجود است؛ تعداد را کم کنید.`
              : 'این کالا تمام شده است؛ آن را از سبد بردارید.'}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <QuantityStepper line={line} />
          <div className="flex min-w-0 flex-col items-end gap-0.5 text-end">
            {unitCompareAt && (
              <span className="flex items-center gap-1.5 text-xs">
                <DiscountBadge className="rounded-md font-bold" percent={discount} />
                <s className="text-muted-foreground">{formatNumber(unitCompareAt * quantity)}</s>
              </span>
            )}
            <Price
              amount={unitPrice * quantity}
              as="span"
              className={cn('font-bold', compact ? 'text-sm' : 'text-[15px]')}
            />
            {quantity > 1 && !compact && (
              <span className="text-[11px] text-muted-foreground">
                هر عدد {formatToman(unitPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </li>
  )
}

export const CartLines = ({
  className,
  compact,
  onNavigate,
}: {
  className?: string
  compact?: boolean
  onNavigate?: () => void
}) => {
  const lines = useCartLines()
  return (
    <ul className={cn('flex flex-col divide-y divide-border', className)}>
      {lines.map((line) => (
        <LineItem compact={compact} key={line.id} line={line} onNavigate={onNavigate} />
      ))}
    </ul>
  )
}

export const CartEmpty = ({ onNavigate }: { onNavigate?: () => void }) => (
  <EmptyState
    action={
      <Button as={Link} href="/shop" onClick={onNavigate} size="lg" variant="primary">
        رفتن به فروشگاه
      </Button>
    }
    className="px-6 py-16"
    icon="cart"
    text={
      siteConfig.features.vehicles
        ? 'خودروی خود را انتخاب کنید و لوازم مناسب آن را ببینید.'
        : 'محصولات فروشگاه را ببینید و هرچه لازم دارید به سبد اضافه کنید.'
    }
    title="سبد خرید شما خالی است"
  />
)

/** سبدی هست ولی نیامد (شبکهٔ قطع)؛ «خالی» گفته نمی‌شود چون کالاهای مشتری سر جایشان است */
export const CartLoadError = () => (
  <EmptyState
    action={
      <Button onClick={() => window.location.reload()} size="lg" variant="primary">
        تلاش دوباره
      </Button>
    }
    className="px-6 py-16"
    icon="info"
    text="کالاهای شما محفوظ است. اتصال اینترنت را بررسی کنید."
    title="سبد خرید بارگذاری نشد"
  />
)
