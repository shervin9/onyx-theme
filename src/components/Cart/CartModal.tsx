'use client'

import { Icon } from '@/components/icons/Icon'
import { Price } from '@/components/Price'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { toPersianDigits } from '@onyx/core/persian'
import { Button, Spinner } from '@kashi-ui/react'
import { useCartStatus } from '@onyx/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useState } from 'react'

import { useCartTotals } from './cartData'
import { useCartCount } from './cartData'
import { CartEmpty, CartLines, CartLoadError } from './CartLines'
import { FreeShippingProgress } from './CartSummary'
import { CouponAutoApply } from './CouponAutoApply'
import { OpenCartButton } from './OpenCart'

/** سبد خرید کشویی (دسکتاپ). در موبایل نوار پایین به صفحهٔ /cart می‌رود. */
export function CartModal() {
  const count = useCartCount()
  const totals = useCartTotals()
  const status = useCartStatus()
  const pathname = usePathname()
  // مسیری که کشو در آن باز شده؛ با تغییر مسیر، کشو خودبه‌خود بسته است
  const [openOn, setOpenOn] = useState<string>()
  const isOpen = openOn === pathname
  const close = () => setOpenOn(undefined)

  return (
    <>
      <CouponAutoApply />
      <Sheet onOpenChange={(open) => setOpenOn(open ? pathname : undefined)} open={isOpen}>
        <SheetTrigger asChild>
          <OpenCartButton quantity={count} />
        </SheetTrigger>

        <SheetContent className="flex w-full flex-col gap-0 sm:max-w-md" side="left">
          <SheetHeader className="border-b">
            <SheetTitle>
              سبد خرید
              {count > 0 && (
                <span className="ms-1 text-sm font-medium text-muted-foreground">
                  ({toPersianDigits(count)} کالا)
                </span>
              )}
            </SheetTitle>
            <SheetDescription className="sr-only">کالاهای انتخاب‌شده</SheetDescription>
          </SheetHeader>

          {!count ? (
            status === 'loading' ? (
              <div aria-label="در حال بارگذاری سبد خرید" className="flex justify-center py-16" role="status">
                <Spinner size="lg" />
              </div>
            ) : status === 'failed' ? (
              <CartLoadError />
            ) : (
              <CartEmpty onNavigate={close} />
            )
          ) : (
            <>
              <FreeShippingProgress className="border-b px-4 py-3" totals={totals} />
              <CartLines className="flex-1 overflow-y-auto px-4" compact onNavigate={close} />
              <div className="flex flex-col gap-3 border-t p-4">
                {totals.savings > 0 && (
                  <div className="flex items-center justify-between text-sm text-deal-text">
                    <span>سود شما از تخفیف</span>
                    <Price amount={totals.savings} as="span" className="font-bold" />
                  </div>
                )}
                {totals.couponDiscount > 0 && (
                  <div className="flex items-center justify-between gap-2 text-sm text-deal-text">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Icon className="shrink-0" name="discount" size={16} />
                      <span className="truncate">
                        تخفیف کد{' '}
                        <span className="font-bold" dir="ltr">
                          {totals.coupon.status.code}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 font-bold">
                      <span aria-hidden>−</span>
                      <Price amount={totals.couponDiscount} as="span" />
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {totals.couponDiscount > 0 ? 'جمع پس از تخفیف' : 'جمع سبد خرید'}
                  </span>
                  <Price
                    amount={Math.max(0, totals.subtotal - totals.couponDiscount)}
                    as="span"
                    className="text-lg font-black"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    as={Link}
                    block
                    href="/cart"
                    onClick={close}
                    size="lg"
                    variant="secondary"
                  >
                    مشاهدهٔ سبد
                  </Button>
                  <Button
                    as={Link}
                    block
                    href="/checkout"
                    iconEnd={<Icon name="arrow-left" size={18} />}
                    onClick={close}
                    size="lg"
                    variant="primary"
                  >
                    ادامهٔ خرید
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
