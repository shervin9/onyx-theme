'use client'

import { AddToCart } from '@/components/Cart/AddToCart'
import { Dialog } from '@kashi-ui/react'
import React from 'react'

import { usePdp } from './context'
import { PriceBlock } from './PriceBlock'
import { VariantOptions } from './VariantSelector'

/** برگهٔ پایین انتخاب تنوع (مثل SizePickerSheet ایران‌اسپورتر): با انتخاب کامل، محصول افزوده می‌شود. */
const VariantPickerSheet = () => {
  const { groups, product, setSheetOpen, sheetOpen } = usePdp()
  const label = groups.map((g) => g.label).join(' و ')

  return (
    <Dialog
      description={product.title}
      onOpenChange={setSheetOpen}
      open={sheetOpen}
      placement="bottom"
      title={`انتخاب ${label || 'گزینه'}`}
    >
      <div className="pb-safe">
        <VariantOptions />
      </div>
    </Dialog>
  )
}

/** نوار خرید ثابت پایین صفحه در موبایل: قیمت + «افزودن به سبد» (یا شمارندهٔ تعداد). */
export const MobileBuyBar = () => {
  const { quantity } = usePdp()
  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-safe pt-3 lg:hidden">
        <div className="container flex items-center gap-3">
          {quantity === 0 && (
            <div className="shrink-0">
              <PriceBlock size="sm" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <AddToCart compact />
          </div>
        </div>
      </div>
      <div aria-hidden className="h-24 lg:hidden" />
      <VariantPickerSheet />
    </>
  )
}
