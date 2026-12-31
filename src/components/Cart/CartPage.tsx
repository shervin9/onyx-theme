'use client'

import type { Product } from '@/payload-types'

import { AppBar } from '@/components/AppBar'
import { Icon } from '@/components/icons/Icon'
import { Price } from '@/components/Price'
import { ProductRail } from '@/components/ProductRail'
import { SectionHeading } from '@/components/SectionHeading'
import { toPersianDigits } from '@onyx/core/persian'
import { Button } from '@kashi-ui/react'
import { useCartStatus } from '@onyx/react'
import Link from 'next/link'
import React from 'react'

import { useCartTotals } from './cartData'
import { CartEmpty, CartLines, CartLoadError } from './CartLines'
import { CartSummary, FreeShippingProgress } from './CartSummary'
import { CouponBox } from './CouponBox'

const CartSkeleton = () => (
  <ul aria-label="در حال بارگذاری سبد خرید" className="flex flex-col divide-y divide-border">
    {[0, 1, 2].map((i) => (
      <li className="flex gap-4 py-4" key={i}>
        <span className="size-24 shrink-0 animate-pulse rounded-2xl bg-muted" />
        <span className="flex flex-1 flex-col gap-2 pt-1">
          <span className="h-4 w-3/4 animate-pulse rounded bg-muted" />
          <span className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        </span>
      </li>
    ))}
  </ul>
)

export const CartPage = ({ suggestions = [] }: { suggestions?: Partial<Product>[] }) => {
  const totals = useCartTotals()
  const { count } = totals

  // سبد از localStorage و سپس API بارگذاری می‌شود؛ تا آن موقع «سبد خالی» نشان داده نشود
  const status = useCartStatus()

  const inCart = new Set(totals.lines.map((l) => l.product.id))
  const suggested = suggestions.filter((p) => p.id && !inCart.has(p.id)).slice(0, 12)
  const isEmpty = !count && status !== 'loading'

  return (
    <>
      <AppBar
        fallbackHref="/shop"
        title={count ? `سبد خرید (${toPersianDigits(count)})` : 'سبد خرید'}
      />

      <div className="container pb-8 pt-4 lg:pb-16 lg:pt-8">
        <h1 className="mb-6 hidden text-2xl font-black lg:block">
          سبد خرید{' '}
          {count > 0 && (
            <span className="text-base font-medium text-muted-foreground">
              ({toPersianDigits(count)} کالا)
            </span>
          )}
        </h1>

        {isEmpty ? (
          <div>
            {status === 'failed' ? <CartLoadError /> : <CartEmpty />}
          </div>
        ) : (
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
            <section aria-label="کالاهای سبد خرید" className="surface min-w-0 flex-1 px-4 sm:px-6">
              {count ? <CartLines /> : <CartSkeleton />}
            </section>

            <aside className="flex w-full flex-col gap-4 lg:sticky lg:top-36 lg:w-[380px] lg:shrink-0">
              <div className="surface flex flex-col gap-5 p-5">
                <h2 className="text-base font-black">خلاصهٔ سفارش</h2>
                <CartSummary totals={totals} />
                <CouponBox className="-mt-1 border-t pt-3" />
                <Button
                  as={Link}
                  block
                  className="hidden lg:inline-flex"
                  href="/checkout"
                  iconEnd={<Icon name="arrow-left" size={20} />}
                  size="lg"
                  variant="primary"
                >
                  ادامهٔ فرایند خرید
                </Button>
                <FreeShippingProgress className="border-t pt-4" totals={totals} />
              </div>
              <p className="flex items-start gap-2 px-2 text-xs leading-5 text-muted-foreground">
                <Icon className="mt-0.5 shrink-0" name="info" size={16} />
                کالاهای سبد خرید رزرو نمی‌شوند؛ برای ثبت سفارش، مراحل خرید را تکمیل کنید.
              </p>
            </aside>
          </div>
        )}

        {!isEmpty && suggested.length > 0 && (
          <section className="mt-10 lg:mt-14">
            <SectionHeading
              href="/shop"
              title="شاید این‌ها را هم بخواهید"
            />
            <ProductRail products={suggested} />
          </section>
        )}
      </div>

      {/* موبایل: مبلغ قابل پرداخت و دکمهٔ ادامه، چسبیده به پایین صفحه */}
      {count > 0 && (
        <>
          <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 pb-safe pt-3 backdrop-blur lg:hidden">
            <div className="container flex items-center gap-3">
              <Button
                as={Link}
                className="flex-1"
                href="/checkout"
                iconEnd={<Icon name="arrow-left" size={20} />}
                size="lg"
                variant="primary"
              >
                ادامهٔ فرایند خرید
              </Button>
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
