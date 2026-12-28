'use client'

import { toPersianDigits } from '@onyx/core/persian'
import React from 'react'

import { usePdp } from './context'

/** «تنها N عدد باقی مانده» وقتی موجودی کم است (کمتر از ۱۰). */
export const StockIndicator = () => {
  const { stock } = usePdp()
  if (typeof stock !== 'number' || stock <= 0 || stock >= 10) return null
  return (
    <p className="text-sm font-bold text-deal-text">
      تنها {toPersianDigits(stock)} عدد در انبار باقی مانده
    </p>
  )
}
