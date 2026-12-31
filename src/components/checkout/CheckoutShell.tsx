'use client'

import { AppBar } from '@/components/AppBar'
import { useCartTotals } from '@/components/Cart/cartData'
import { CartLoadError } from '@/components/Cart/CartLines'
import { CartSummary, FreeShippingProgress } from '@/components/Cart/CartSummary'
import { CouponAutoApply } from '@/components/Cart/CouponAutoApply'
import { CouponBox } from '@/components/Cart/CouponBox'
import { Icon } from '@/components/icons/Icon'
import { Media } from '@/components/Media'
import { Price } from '@/components/Price'
import { toPersianDigits } from '@onyx/core/persian'
import { cn } from '@/utilities/cn'
import { Button, Stepper } from '@kashi-ui/react'
import { useCartStatus } from '@onyx/react'
import Link from 'next/link'
import { ProductPlaceholder } from '@/components/ProductPlaceholder'
import React, { useState } from 'react'

const STEPS = [{ title: 'اطلاعات تماس' }, { title: 'آدرس و ارسال' }, { title: 'پرداخت' }]

export type CheckoutCta = {
  label: string
  disabled?: boolean
  loading?: boolean
  icon?: 'arrow-left' | 'lock'
  /** دکمه فرمی با این id را ارسال می‌کند */
  form?: string
  onClick?: () => void
}

/** کارت سفید بخش‌های مراحل پرداخت */
export const CheckoutSection = ({
  action,
  children,
  className,
  title,
}: {
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  title: React.ReactNode
}) => (
  <section className={cn('surface flex flex-col gap-4 p-4 sm:p-5', className)}>
    <div className="flex min-h-8 items-center justify-between gap-3">
      <h2 className="text-base font-black">{title}</h2>
      {action}
    </div>
    {children}
  </section>
)

const SummaryCard = ({ cta, showItems }: { cta: React.ReactNode; showItems?: boolean }) => {
  const totals = useCartTotals()
  const [open, setOpen] = useState(false)

  return (
    <div className="surface flex flex-col gap-4 p-4 sm:p-5">
      <button
        aria-expanded={showItems || open}
        className="flex min-h-11 items-center justify-between gap-2 text-start"
        disabled={showItems}
        onClick={() => setOpen((o) => !o)}
        type="button"
      >
        <h2 className="text-base font-black">خلاصهٔ سفارش</h2>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          {toPersianDigits(totals.count)} کالا
          {!showItems && (
            <Icon
              className={cn('transition-transform', open && 'rotate-180')}
              name="chevron-down"
              size={18}
            />
          )}
        </span>
      </button>

      {(showItems || open) && (
        <ul className="flex flex-col gap-3 border-b pb-4">
          {totals.lines.map((line) => (
            <li className="flex items-center gap-3" key={line.id}>
              <span className="packshot size-14 shrink-0 rounded-xl ring-1 ring-border">
                {line.image && typeof line.image === 'object' ? (
                  <Media fill resource={line.image} />
                ) : (
                  <ProductPlaceholder size="sm" />
                )}
                <span className="absolute bottom-0.5 end-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-foreground px-1 text-[11px] font-bold text-background">
                  {toPersianDigits(line.quantity)}
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-xs font-medium leading-5">
                  {line.product.title}
                </span>
                {line.options && (
                  <span className="block truncate text-[11px] text-muted-foreground">
                    {line.options}
                  </span>
                )}
              </span>
              <Price
                amount={line.unitPrice * line.quantity}
                as="span"
                className="shrink-0 text-xs font-bold"
              />
            </li>
          ))}
        </ul>
      )}

      <CouponBox />
      <CartSummary totals={totals} />
      <FreeShippingProgress totals={totals} />
      <div className="hidden lg:block">{cta}</div>
    </div>
  )
}

/**
 * قاب مشترک مراحل پرداخت (الگوی FlowAppBar): نوار بالا با بازگشت و عنوان و لوگوی وسط در دسکتاپ،
 * Stepper، ستون انتخاب‌ها در سمت شروع و خلاصهٔ سفارش چسبان در سمت پایان، و نوار ثابت پایین در موبایل.
 */
export const CheckoutShell = ({
  backHref,
  children,
  cta,
  note,
  step,
  summaryItems = true,
  title,
}: {
  backHref: string
  children: React.ReactNode
  cta?: CheckoutCta
  /** یادداشت زیر خلاصهٔ سفارش */
  note?: string
  step: 0 | 1 | 2
  summaryItems?: boolean
  title: string
}) => {
  const status = useCartStatus()
  const ready = status !== 'loading'
  const totals = useCartTotals()
  const empty = ready && totals.count === 0

  const renderCta = (className?: string) =>
    cta && (
      <Button
        block
        className={className}
        disabled={cta.disabled}
        form={cta.form}
        iconEnd={
          cta.icon !== 'lock' ? <Icon name={cta.icon ?? 'arrow-left'} size={20} /> : undefined
        }
        iconStart={cta.icon === 'lock' ? <Icon name="lock" size={20} /> : undefined}
        loading={cta.loading}
        onClick={cta.onClick}
        size="lg"
        type={cta.form ? 'submit' : 'button'}
        variant="primary"
      >
        {cta.label}
      </Button>
    )

  return (
    <>
      <CouponAutoApply />
      <AppBar desktop fallbackHref={backHref} title={title} />

      <div className="container">
        <div className="mx-auto flex max-w-md flex-col gap-4 pb-8 pt-4 lg:max-w-5xl lg:gap-6 lg:pb-16 lg:pt-8">
          <Stepper className="checkout-stepper" current={step} label="مراحل خرید" steps={STEPS} />

          {!ready ? (
            <div
              aria-label="در حال بارگذاری"
              className="flex flex-col gap-4 lg:flex-row"
              role="status"
            >
              <div className="h-64 flex-1 animate-pulse rounded-3xl bg-card" />
              <div className="h-64 animate-pulse rounded-3xl bg-card lg:w-80" />
            </div>
          ) : status === 'failed' ? (
            <div className="surface">
              <CartLoadError />
            </div>
          ) : empty ? (
            <div className="surface flex flex-col items-center gap-4 px-6 py-14 text-center">
              <span className="shrink-0 text-muted-foreground">
                <Icon name="cart" size={40} />
              </span>
              <p className="text-lg font-bold">سبد خرید شما خالی است</p>
              <p className="max-w-xs text-sm leading-6 text-muted-foreground">
                برای ادامهٔ خرید، ابتدا کالایی به سبد اضافه کنید.
              </p>
              <Button as={Link} href="/shop" size="lg" variant="primary">
                رفتن به فروشگاه
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
              <div className="flex min-w-0 flex-1 flex-col gap-4">{children}</div>
              <aside className="flex w-full flex-col gap-4 lg:sticky lg:top-24 lg:w-80 lg:shrink-0">
                <SummaryCard cta={renderCta()} showItems={summaryItems} />
                {note && (
                  <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                    <Icon name="shield" size={16} />
                    {note}
                  </p>
                )}
              </aside>
            </div>
          )}
        </div>
      </div>

      {ready && !empty && cta && (
        <>
          <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 pb-safe pt-3 backdrop-blur lg:hidden">
            <div className="container flex max-w-md items-center gap-3">
              <div className="min-w-0 flex-1">{renderCta()}</div>
              <div className="flex shrink-0 flex-col items-end">
                <span className="text-xs text-muted-foreground">مبلغ قابل پرداخت</span>
                <Price amount={totals.total} as="span" className="font-black" />
              </div>
            </div>
          </div>
          <div aria-hidden className="h-24 lg:hidden" />
        </>
      )}
    </>
  )
}
