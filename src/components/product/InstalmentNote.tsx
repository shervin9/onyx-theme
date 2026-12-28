'use client'

import { useOffers } from '@/components/checkout/useOffers'
import { SnappPayLogo } from '@/components/icons/SnappPayLogo'
import { formatToman } from '@onyx/core/shared'
import React from 'react'

import { usePdp } from './context'

/** مبلغ هر قسط زیر قیمت؛ فقط اگر اسنپ‌پی همین مبلغ را بپذیرد */
export const InstalmentNote = () => {
  const { inStock, price, stock } = usePdp()
  const available = inStock && stock !== 0
  const { offers, pending } = useOffers(price, available)

  if (!available || !price) return null
  // جایش از اول نگه داشته می‌شود تا دکمهٔ خرید زیر انگشت مشتری جابه‌جا نشود
  if (pending && !offers.length) return <div aria-hidden className="h-[68px] animate-pulse rounded-2xl bg-muted" />
  if (!offers.some((o) => o.name === 'snapppay')) return null
  return (
    <div className="flex min-h-[68px] items-center gap-3 rounded-2xl px-4 py-3 ring-1 ring-border">
      <SnappPayLogo className="size-8 shrink-0" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-bold">هر قسط با اسنپ‌پی: {formatToman(Math.round(price / 4))}</span>
        <span className="text-xs leading-5 text-muted-foreground">۴ قسط ماهانه. بدون سود، چک و ضامن.</span>
      </div>
    </div>
  )
}
