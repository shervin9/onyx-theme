import { cn } from '@/utilities/cn'
import React from 'react'

import type { CheckoutAddress } from './flowState'

/** نشانگر دایره‌ای انتخاب، مشترک کارت‌های آدرس و روش ارسال */
export const RadioDot = ({ active }: { active: boolean }) => (
  <span
    aria-hidden
    className={cn(
      'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors',
      active ? 'border-brand' : 'border-muted-foreground/40',
    )}
  >
    {active && <span className="size-2.5 rounded-full bg-brand" />}
  </span>
)

export const addressLines = (a: CheckoutAddress) => ({
  name: [a.firstName, a.lastName].filter(Boolean).join(' '),
  place: [a.state, a.city].filter(Boolean).join('، '),
  street: [a.addressLine1, a.addressLine2].filter(Boolean).join('، '),
})
