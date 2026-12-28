'use client'

import { cn } from '@/utilities/cn'
import React from 'react'

import { usePdp } from './context'
import { formatNumber } from '@onyx/core/shared'
import { DiscountBadge } from '@/components/ui/badges'

/** قیمت: قیمت قبلی خط‌خورده + درصد تخفیف، و قیمت درشت با «تومان». ناموجود → قیمت کم‌رنگ. */
export const PriceBlock = ({ size = 'lg' }: { size?: 'lg' | 'sm' }) => {
  const { compareAt, discount, from, inStock, price, stock } = usePdp()
  const soldOut = !inStock || stock === 0
  const lg = size === 'lg'

  if (typeof price !== 'number') return null

  return (
    <div className={cn('flex flex-col', lg ? 'gap-1' : 'gap-0.5')}>
      {compareAt && !soldOut ? (
        <span className="flex items-center gap-2">
          <DiscountBadge percent={discount} />
          <span
            className={cn(
              'text-muted-foreground line-through decoration-1',
              lg ? 'text-sm' : 'text-xs',
            )}
          >
            {formatNumber(compareAt)}
          </span>
        </span>
      ) : null}
      <span className={cn('flex items-baseline gap-1.5', soldOut && 'text-muted-foreground')}>
        {from && <span className="text-sm text-muted-foreground">از</span>}
        <span
          className={cn(
            'font-black',
            lg ? 'text-[1.75rem] leading-9' : 'text-lg leading-6',
          )}
        >
          {formatNumber(price)}
        </span>
        <span className={cn('text-muted-foreground', lg ? 'text-sm' : 'text-xs')}>تومان</span>
      </span>
    </div>
  )
}
